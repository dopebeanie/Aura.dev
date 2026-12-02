import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';

const origin = 'https://account.aura.test';
const digest = value => createHash('sha256').update(value).digest('hex');
const password = 'Isolated-regression-pass-42';
let mf, db, client = 0;
const time = () => Math.floor(Date.now() / 1000);
before(async () => {
  mf = new Miniflare(convertV4MiniflareOptions({
    modules:true, scriptPath:fileURLToPath(new URL('../src/worker.mjs', import.meta.url)),
    compatibilityDate:'2026-12-02', d1Databases:['DB'], bindings:{ AUTH_PEPPER:randomBytes(48).toString('hex') },
    serviceBindings:{ ASSETS:request => new URL(request.url).pathname === '/payload/AuraDev.Loader.exe'
      ? new Response(new Uint8Array([77,90,0,1,2]), {headers:{'Content-Type':'application/octet-stream'}})
      : new Response('account asset', {headers:{'Content-Type':'text/html'}}) },
  }));
  db = await mf.getD1Database('DB');
  const schema = await readFile(new URL('../migrations/0001_accounts.sql', import.meta.url), 'utf8');
  for (const statement of schema.split(';').map(sql => sql.trim()).filter(Boolean)) await db.prepare(statement).run();
});
after(async () => { await mf?.dispose(); });
async function invite({ expires = time() + 3600, revoked = 0 } = {}) {
  const token = `AURA-${randomBytes(32).toString('base64url')}`;
  await db.prepare('INSERT INTO invites (token_hash, expires_at, revoked, created_at) VALUES (?, ?, ?, ?)').bind(digest(token), expires, revoked, time()).run();
  return token;
}
function request(path, {body, cookie, ip, requestOrigin = origin, method = body === undefined ? 'GET' : 'POST', headers = {}} = {}) {
  return mf.dispatchFetch(`${origin}${path}`, { method,
    headers:{ ...(body === undefined ? {} : {'Content-Type':'application/json', Origin:requestOrigin}), ...(cookie ? {Cookie:cookie} : {}), 'CF-Connecting-IP':ip || `test-${++client}`, ...headers },
    body:body === undefined ? undefined : JSON.stringify(body) });
}
const cookieOf = response => response.headers.get('Set-Cookie')?.split(';')[0];

test('anonymous users cannot download and direct payload paths are denied', async () => {
  assert.equal((await request('/api/download')).status, 401);
  for (const path of ['/payload/AuraDev.Loader.exe', '/payload%2fAuraDev.Loader.exe', '/account/../payload/AuraDev.Loader.exe', '/.dev.vars', '/src/worker.mjs']) assert.equal((await request(path)).status, 404);
  assert.equal((await request('/account/')).status, 200);
});
test('unknown, expired and revoked invitations cannot register', async () => {
  for (const code of [`AURA-${randomBytes(32).toString('base64url')}`, await invite({expires:time()-1}), await invite({revoked:1})]) {
    assert.equal((await request('/api/register', {body:{username:`blocked_${++client}`, password, invite:code}})).status, 403);
  }
});
test('registration consumes exactly one invite and returns a protected session', async () => {
  const token = await invite();
  const response = await request('/api/register', {body:{username:'member_one', password, invite:token}});
  assert.equal(response.status, 200);
  const cookie = cookieOf(response);
  assert.match(response.headers.get('Set-Cookie'), /HttpOnly; Secure; SameSite=Strict/);
  assert.match(response.headers.get('Cache-Control'), /no-store/);
  assert.equal((await request('/api/me', {cookie})).status, 200);
  const download = await request('/api/download', {cookie});
  assert.equal(download.status, 200);
  assert.match(download.headers.get('Content-Disposition'), /AuraDev.Loader.exe/);
  assert.deepEqual(new Uint8Array(await download.arrayBuffer()), new Uint8Array([77,90,0,1,2]));
  assert.equal((await request('/api/register', {body:{username:'invite_reuse', password, invite:token}})).status, 403);
  const stored = await db.prepare('SELECT * FROM users WHERE username = ?').bind('member_one').first();
  assert.notEqual(stored.password_hash, password);
  assert.notEqual(stored.invite_hash, token);
  const session = await db.prepare('SELECT token_hash FROM sessions WHERE user_id = ?').bind(stored.id).first();
  assert.notEqual(session.token_hash, cookie.split('=')[1]);
  const logout = await request('/api/logout', {body:{}, cookie});
  assert.equal(logout.status, 200);
  assert.equal((await request('/api/download', {cookie})).status, 401);
});
test('simultaneous registration has a single winner per invitation', async () => {
  const token = await invite();
  const results = await Promise.all([0,1,2,3].map(index => request('/api/register', {body:{username:`race_${index}`, password, invite:token}})));
  assert.equal(results.filter(response => response.status === 200).length, 1);
  assert.equal((await db.prepare('SELECT count(*) AS n FROM users WHERE invite_hash = ?').bind(digest(token)).first()).n, 1);
});
test('duplicate username cannot consume a fresh invitation', async () => {
  const token = await invite();
  assert.equal((await request('/api/register', {body:{username:'MEMBER_ONE', password, invite:token}})).status, 409);
  assert.equal((await request('/api/register', {body:{username:'fresh_member', password, invite:token}})).status, 200);
});
test('login handles wrong passwords, case, expiry, revocation and forged sessions', async () => {
  assert.equal((await request('/api/login', {body:{username:'member_one', password:'a-wrong-password-42'}})).status, 401);
  assert.equal((await request('/api/login', {body:{username:'nonexistent', password}})).status, 401);
  const login = await request('/api/login', {body:{username:'MEMBER_ONE', password}});
  assert.equal(login.status, 200);
  const cookie = cookieOf(login);
  await db.prepare('UPDATE sessions SET expires_at = ? WHERE token_hash = ?').bind(time()-1, digest(cookie.split('=')[1])).run();
  assert.equal((await request('/api/me', {cookie})).status, 401);
  const again = await request('/api/login', {body:{username:'member_one', password}});
  await db.prepare('UPDATE users SET enabled = 0 WHERE username = ?').bind('member_one').run();
  assert.equal((await request('/api/download', {cookie:cookieOf(again)})).status, 401);
  assert.equal((await request('/api/login', {body:{username:'member_one', password}})).status, 401);
  assert.equal((await request('/api/me', {cookie:`__Host-aura_session=${'a'.repeat(64)}`})).status, 401);
});
test('mutation requests reject cross-origin requests, wrong methods and oversized bodies', async () => {
  assert.equal((await request('/api/register', {body:{}, requestOrigin:'https://evil.test'})).status, 403);
  assert.equal((await request('/api/login')).status, 405);
  assert.equal((await request('/api/login', {body:{password:'a'.repeat(5000), username:'huge'}})).status, 400);
  assert.equal((await request('/api/register', {body:{username:'unsafe name', password, invite:await invite()}})).status, 400);
});
test('persistent IP throttle limits repeated login attempts', async () => {
  for (let attempt = 0; attempt < 20; attempt++) assert.equal((await request('/api/login', {body:{}, ip:'one-abusive-ip'})).status, 400);
  assert.equal((await request('/api/login', {body:{}, ip:'one-abusive-ip'})).status, 429);
});
