import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { loadEnv } from 'vite';
import { paths, normalizeBase } from './paths.mjs';

const arg = name => { const index = process.argv.indexOf(name); return index < 0 ? undefined : process.argv[index + 1]; };
const port = Number(arg('--port') || process.env.PORT || 4173);
const host = arg('--host') || '127.0.0.1';
const base = normalizeBase(loadEnv('production', paths.root, 'VITE_').VITE_BASE_PATH);
const root = resolve(paths.root, 'dist');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8' };
await stat(join(root, 'index.html')).catch(() => { throw new Error('Production files are missing. Run npm run build first.'); });

const server = createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }); response.end(); return;
  }
  try {
    const url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    if (base !== '/' && pathname === base.slice(0, -1)) {
      response.writeHead(301, { Location: `${base}${url.search}` }); response.end(); return;
    }
    if (!pathname.startsWith(base)) throw new Error('Not found');
    const relative = pathname.slice(base.length);
    let file = resolve(root, relative);
    if (file !== root && !file.startsWith(`${root}${sep}`)) throw new Error('Not found');
    let info = await stat(file);
    if (info.isDirectory()) {
      if (!pathname.endsWith('/')) {
        response.writeHead(301, { Location: `${pathname}/${url.search}` }); response.end(); return;
      }
      file = join(file, 'index.html');
      info = await stat(file);
    }
    if (!info.isFile() || extname(file) === '.mjs') throw new Error('Not found');
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Content-Length': info.size, 'Cache-Control': 'no-cache' });
    if (request.method === 'HEAD') response.end(); else createReadStream(file).pipe(response);
  } catch {
    const url = new URL(request.url, 'http://localhost');
    const htmlRequest = request.headers.accept?.includes('text/html') || !extname(url.pathname) || url.pathname.endsWith('.html');
    const body = htmlRequest ? await readFile(join(root, url.pathname.startsWith(`${base}en/`) ? 'en/404.html' : '404.html')) : Buffer.from('Not found');
    response.writeHead(404, { 'Content-Type': htmlRequest ? types['.html'] : types['.txt'], 'Content-Length': body.length });
    response.end(request.method === 'HEAD' ? undefined : body);
  }
});
server.listen(port, host, () => console.log(`Aura.dev production preview: http://${host}:${port}${base}`));
process.on('SIGTERM', () => server.close());
process.on('SIGINT', () => server.close());
