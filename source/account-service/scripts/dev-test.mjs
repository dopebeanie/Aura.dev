// Isolated browser fixture. Never imported by the deployed Worker.
import { createHash, randomBytes } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, extname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.ACCOUNT_TEST_PORT || 8788);
const assets = join(root, 'private-assets');
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.exe':'application/octet-stream' };
const mf = new Miniflare(convertV4MiniflareOptions({
  host:'127.0.0.1', port, modules:true, scriptPath:join(root, 'src/worker.mjs'), compatibilityDate:'2026-12-02',
  d1Databases:['DB'], bindings:{AUTH_PEPPER:randomBytes(48).toString('hex')},
  serviceBindings:{ASSETS:async request => {
    const pathname = new URL(request.url).pathname;
    if (!['/account/index.html','/account/style.css','/account/app.js','/account/aura.png','/payload/AuraDev.Loader.exe'].includes(pathname)) return new Response('Not found', {status:404});
    try {
      const body = await readFile(join(assets, pathname));
      return new Response(request.method === 'HEAD' ? null : body, { headers:{'Content-Type':types[extname(pathname)],'Content-Length':String(body.length)} });
    } catch { return new Response('Not found', {status:404}); }
  }},
}));
const db = await mf.getD1Database('DB');
const schema = await readFile(join(root, 'migrations/0001_accounts.sql'), 'utf8');
for (const statement of schema.split(';').map(sql => sql.trim()).filter(Boolean)) await db.prepare(statement).run();
const invitation = `AURA-${randomBytes(32).toString('base64url')}`;
const time = Math.floor(Date.now()/1000);
await db.prepare('INSERT INTO invites(token_hash, expires_at, created_at) VALUES (?, ?, ?)').bind(createHash('sha256').update(invitation).digest('hex'), time+3600, time).run();
await mkdir(join(root, 'test-results'), {recursive:true});
await writeFile(join(root, 'test-results/fixture.json'), JSON.stringify({invitation}), {mode:0o600});
console.log(`Isolated account test server: ${(await mf.ready).href}account/`);
async function close() { await mf.dispose(); process.exit(0); }
process.on('SIGINT', close);
process.on('SIGTERM', close);
