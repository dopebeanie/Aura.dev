// Read-only verification against the actual Wrangler or deployed asset router.
const base = new URL(process.argv[2] || 'http://127.0.0.1:8787');
if (base.username || base.password || (base.protocol !== 'https:' && !['127.0.0.1','localhost'].includes(base.hostname))) throw new Error('Use HTTPS, or a local loopback preview.');
const checks = [
  ['/account/',200,'text/html'],
  ['/account/app.js',200,'javascript'],
  ['/account/style.css',200,'text/css'],
  ['/payload/AuraDev.Loader.exe',404,'application/json'],
  ['/api/download',401,'application/json'],
];
for (const [path, status, type] of checks) {
  const response = await fetch(new URL(path, base.origin), { redirect:'manual', signal:AbortSignal.timeout(20000) });
  if (response.status !== status || !response.headers.get('Content-Type')?.includes(type)) throw new Error(`Unexpected response for ${path}: ${response.status}, ${response.headers.get('Content-Type')}`);
  await response.arrayBuffer();
  console.log(`PASS ${path}: ${response.status}`);
}
console.log('Account assets load; the direct payload and anonymous download are blocked. Authenticated download still needs a real account smoke test.');
