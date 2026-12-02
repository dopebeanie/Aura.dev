import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await readFile(join(root, 'wrangler.jsonc'), 'utf8'));
if (config.assets?.run_worker_first !== true || config.assets?.directory !== './private-assets' || config.assets?.html_handling !== 'none' || config.preview_urls !== false) throw new Error('Unsafe static-asset routing. All requests must pass through the Worker; HTML redirects and version previews must be disabled.');
if (!config.d1_databases?.[0]?.database_id || /^0{8}-/.test(config.d1_databases[0].database_id)) throw new Error('Create the Cloudflare D1 database and set database_id before deploying.');
const files = [];
async function walk(folder, prefix = '') {
  for (const entry of await readdir(folder, { withFileTypes:true })) {
    const relative = `${prefix}${entry.name}`;
    if (entry.isDirectory()) await walk(join(folder, entry.name), `${relative}/`); else files.push(relative);
  }
}
await walk(join(root, 'private-assets'));
const allowed = ['account/index.html', 'account/app.js', 'account/style.css', 'account/aura.png', 'payload/AuraDev.Loader.exe'].sort();
if (JSON.stringify(files.sort()) !== JSON.stringify(allowed)) throw new Error('Unexpected or missing private deployment assets.');
const exe = await readFile(join(root, 'private-assets/payload/AuraDev.Loader.exe'));
if (createHash('sha256').update(exe).digest('hex').toUpperCase() !== 'C0704AC653945BABC6BCC380C795E8E1080BA4B91F81EDDEAB759F53A0D1AE45') throw new Error('Loader SHA-256 mismatch.');
console.log('Deployment asset allowlist, private routing, database ID, and loader SHA-256 verified.');
