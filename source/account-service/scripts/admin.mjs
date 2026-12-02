import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { passwordHash, sha256 } from '../src/worker.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const action = args[0];
if (args.includes('--remote') === args.includes('--local')) throw new Error('Choose exactly one database: --local or --remote.');
const option = name => args[args.indexOf(name) + 1];
const time = Math.floor(Date.now() / 1000);
const sqlString = value => `'${value.replaceAll("'", "''")}'`;
let sql, output;
if (action === 'invite') {
  const days = args.includes('--days') ? Number(option('--days')) : 7;
  if (!Number.isInteger(days) || days < 1 || days > 365) throw new Error('--days must be from 1 to 365.');
  const token = `AURA-${randomBytes(32).toString('base64url')}`;
  const expiry = time + days * 86400;
  sql = `INSERT INTO invites (token_hash, expires_at, created_at) VALUES (${sqlString(await sha256(token))}, ${expiry}, ${time}) RETURNING token_hash;`;
  output = `One-use invitation (save privately): ${token}\nExpires: ${new Date(expiry * 1000).toISOString()}`;
} else if (['disable', 'enable', 'reset-password'].includes(action)) {
  const username = args.includes('--username') ? option('--username') : '';
  if (!/^[a-zA-Z0-9_]{3,32}$/.test(username)) throw new Error('Supply --username followed by an existing username.');
  if (action === 'reset-password') {
    if (!process.env.AUTH_PEPPER || process.env.AUTH_PEPPER.length < 32) throw new Error('Set AUTH_PEPPER privately in this shell to the existing service secret before resetting a password.');
    const password = randomBytes(24).toString('base64url');
    const salt = randomBytes(16).toString('hex');
    const hash = await passwordHash(password, salt, process.env.AUTH_PEPPER);
    sql = `UPDATE users SET password_salt = '${salt}', password_hash = '${hash}' WHERE username = ${sqlString(username)} COLLATE NOCASE RETURNING username;`;
    output = `Password reset for ${username}. Share privately: ${password}`;
  } else {
    sql = `UPDATE users SET enabled = ${action === 'enable' ? 1 : 0} WHERE username = ${sqlString(username)} COLLATE NOCASE RETURNING username;`;
    output = `Updated access for ${username}: ${action}.`;
  }
  // Prevent a revoked session becoming valid again after re-enabling an account.
  sql += `\nDELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE username = ${sqlString(username)} COLLATE NOCASE);`;
} else { throw new Error('Unknown action. Use invite, disable, enable, reset-password.'); }

const folder = await mkdtemp(join(tmpdir(), 'aura-account-admin-'));
try {
  const file = join(folder, 'operation.sql');
  await writeFile(file, sql, { mode:0o600 });
  const result = spawnSync(process.execPath, [join(root, 'node_modules/wrangler/bin/wrangler.js'), 'd1', 'execute', 'DB', args.includes('--remote') ? '--remote' : '--local', '--file', file, '--yes', '--json'], { cwd:root, stdio:['ignore','pipe','pipe'], encoding:'utf8', shell:false });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('Database operation failed. No invitation or password is issued. Check database configuration and Cloudflare authentication.');
  const confirmation = JSON.parse(result.stdout);
  if (!Array.isArray(confirmation) || confirmation[0]?.results?.length !== 1) throw new Error('No matching account or confirmed database change. No invitation or password is issued.');
  console.log(output);
} finally { await rm(folder, { recursive:true, force:true }); }
