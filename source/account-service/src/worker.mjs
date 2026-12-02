// All requests, including assets, must run this Worker first (wrangler.jsonc).
const encoder = new TextEncoder();
const DAY = 86400;
const ITERATIONS = 100000;
const COOKIE = '__Host-aura_session';
const USERNAME = /^[a-zA-Z0-9_]{3,32}$/;
const INVITE = /^AURA-[A-Za-z0-9_-]{43}$/;
const hex = bytes => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
const unhex = value => Uint8Array.from(value.match(/.{2}/g) || [], byte => parseInt(byte, 16));
const now = () => Math.floor(Date.now() / 1000);
const random = (length = 32) => hex(crypto.getRandomValues(new Uint8Array(length)));
export const sha256 = async text => hex(await crypto.subtle.digest('SHA-256', encoder.encode(text)));

export async function passwordHash(password, salt, pepper) {
  // Pepper is a mandatory Worker secret, never stored in D1 or public assets.
  const key = await crypto.subtle.importKey('raw', encoder.encode(pepper), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const input = await crypto.subtle.sign('HMAC', key, encoder.encode(password));
  const material = await crypto.subtle.importKey('raw', input, 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: unhex(salt), iterations: ITERATIONS, hash: 'SHA-256' }, material, 256));
}

function equal(left, right) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index++) difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return difference === 0;
}

function json(value, status = 200, headers = {}) {
  return new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } });
}
const error = (code, status) => json({ error: code }, status);
const sessionCookie = (token, seconds) => `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${seconds}`;

function harden(response, accountOrigin) {
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-store, private');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'no-referrer');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('Content-Security-Policy', `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; object-src 'none'`);
  if (accountOrigin.startsWith('https:')) headers.set('Strict-Transport-Security', 'max-age=31536000');
  return new Response(response.body, { status: response.status, headers });
}

async function limited(env, scope, identity, maximum, seconds) {
  const time = now();
  const bucket = `${scope}:${await sha256(identity)}`;
  const row = await env.DB.prepare(`INSERT INTO rate_limits (bucket, attempts, expires_at) VALUES (?, 1, ?)
    ON CONFLICT(bucket) DO UPDATE SET
      attempts = CASE WHEN rate_limits.expires_at <= ? THEN 1 ELSE rate_limits.attempts + 1 END,
      expires_at = CASE WHEN rate_limits.expires_at <= ? THEN excluded.expires_at ELSE rate_limits.expires_at END
    RETURNING attempts`).bind(bucket, time + seconds, time, time).first();
  return row.attempts > maximum;
}

async function currentUser(request, env) {
  const token = request.headers.get('Cookie')?.split(';').map(item => item.trim()).find(item => item.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  return env.DB.prepare(`SELECT users.id, users.username, sessions.token_hash AS session_hash
    FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ? AND users.enabled = 1`).bind(await sha256(token), now()).first();
}

async function beginSession(env, userId, username) {
  const token = random();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now()),
    env.DB.prepare('DELETE FROM rate_limits WHERE expires_at <= ?').bind(now()),
    env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), userId, now() + DAY),
  ]);
  return json({ user: { username } }, 200, { 'Set-Cookie': sessionCookie(token, DAY) });
}

async function readInput(request) {
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return null;
  const declared = Number(request.headers.get('Content-Length') || 0);
  if (declared > 4096) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks = [];
  let size = 0;
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    size += chunk.value.byteLength;
    if (size > 4096) { await reader.cancel(); return null; }
    chunks.push(chunk.value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  try {
    const input = JSON.parse(new TextDecoder().decode(bytes));
    return input && typeof input === 'object' && !Array.isArray(input) ? input : null;
  } catch { return null; }
}

async function handle(request, env) {
  const url = new URL(request.url);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !local) return error('https_required', 400);
  const path = url.pathname;
  if (request.method === 'POST') {
    // No CORS: passwords and cookies are sent only from this account origin.
    if (request.headers.get('Origin') !== url.origin || request.headers.get('Sec-Fetch-Site') === 'cross-site') return error('origin_rejected', 403);
  }
  if (!['GET', 'HEAD', 'POST'].includes(request.method)) return error('method_not_allowed', 405);
  if (path === '/api/health' && request.method === 'GET') return json({ ok: Boolean(env.DB && env.AUTH_PEPPER?.length >= 32) });
  if (path.startsWith('/api/') && (!env.DB || !env.AUTH_PEPPER || env.AUTH_PEPPER.length < 32)) return error('not_configured', 503);

  if (path === '/api/register' || path === '/api/login') {
    if (request.method !== 'POST') return error('method_not_allowed', 405);
    const ip = request.headers.get('CF-Connecting-IP') || 'local';
    if (await limited(env, 'auth-ip', ip, 20, 900)) return error('try_later', 429);
    const input = await readInput(request);
    if (!input || typeof input.username !== 'string' || typeof input.password !== 'string') return error('invalid_input', 400);
    const username = input.username.trim();
    const password = input.password;
    if (!USERNAME.test(username) || password.length < 12 || password.length > 128) return error('invalid_input', 400);
    if (await limited(env, 'auth-name', username.toLowerCase(), 10, 900)) return error('try_later', 429);
    if (path === '/api/register') {
      if (typeof input.invite !== 'string' || !INVITE.test(input.invite.trim())) return error('invite_invalid', 403);
      const invitation = await sha256(input.invite.trim());
      const valid = await env.DB.prepare(`SELECT token_hash FROM invites WHERE token_hash = ? AND revoked = 0 AND expires_at > ?
        AND NOT EXISTS (SELECT 1 FROM users WHERE invite_hash = invites.token_hash)`).bind(invitation, now()).first();
      if (!valid) return error('invite_invalid', 403);
      const id = crypto.randomUUID();
      const salt = random(16);
      const hash = await passwordHash(password, salt, env.AUTH_PEPPER);
      try {
        // One statement + unique invite_hash: simultaneous requests cannot reuse an invite.
        const result = await env.DB.prepare(`INSERT INTO users (id, username, password_salt, password_hash, invite_hash, created_at)
          SELECT ?, ?, ?, ?, token_hash, ? FROM invites WHERE token_hash = ? AND revoked = 0 AND expires_at > ?
          AND NOT EXISTS (SELECT 1 FROM users WHERE invite_hash = invites.token_hash)`)
          .bind(id, username, salt, hash, now(), invitation, now()).run();
        if (result.meta.changes !== 1) return error('invite_invalid', 403);
      } catch (cause) {
        if (/unique|constraint/i.test(String(cause))) return error('registration_conflict', 409);
        throw cause;
      }
      return beginSession(env, id, username);
    }
    const user = await env.DB.prepare('SELECT id, username, password_salt, password_hash, enabled FROM users WHERE username = ? COLLATE NOCASE').bind(username).first();
    // Perform the same KDF for unknown users. Never expose whether an account exists.
    const hash = await passwordHash(password, user?.password_salt || '00000000000000000000000000000000', env.AUTH_PEPPER);
    if (!user || !equal(hash, user.password_hash) || !user.enabled) return error('credentials_invalid', 401);
    return beginSession(env, user.id, user.username);
  }

  if (path === '/api/me' && request.method === 'GET') {
    const user = await currentUser(request, env);
    return user ? json({ user: { username: user.username } }) : error('unauthorized', 401);
  }
  if (path === '/api/logout' && request.method === 'POST') {
    const user = await currentUser(request, env);
    if (user) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(user.session_hash).run();
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie('', 0) });
  }
  if (path === '/api/download' && ['GET', 'HEAD'].includes(request.method)) {
    const user = await currentUser(request, env);
    if (!user) return error('unauthorized', 401);
    const asset = await env.ASSETS.fetch(new Request(new URL('/payload/AuraDev.Loader.exe', url.origin), { method: request.method }));
    if (asset.status !== 200) return error('download_unavailable', 503);
    const headers = new Headers(asset.headers);
    headers.set('Content-Type', 'application/octet-stream');
    headers.set('Content-Disposition', 'attachment; filename="AuraDev.Loader.exe"');
    return new Response(asset.body, { status: 200, headers });
  }
  // Explicit allowlist. No passthrough, directory browsing, or public payload URL.
  if (['GET', 'HEAD'].includes(request.method)) {
    if (path === '/') return Response.redirect(new URL('/account/', url.origin), 302);
    if (path === '/account') return Response.redirect(new URL('/account/', url.origin), 301);
    if (path === '/account/' || path === '/account/index.html') {
      return env.ASSETS.fetch(new Request(new URL('/account/index.html', url.origin), { method: request.method }));
    }
    if (['/account/app.js', '/account/style.css', '/account/aura.png'].includes(path)) return env.ASSETS.fetch(request);
  }
  return error('not_found', 404);
}

export default {
  async fetch(request, env) {
    try { return harden(await handle(request, env), new URL(request.url).origin); }
    catch { return harden(error('service_unavailable', 503), new URL(request.url).origin); }
  },
};
