import { createHash, randomBytes } from 'node:crypto';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const project = resolve(root, '..');
const loader = process.argv[2] ? resolve(process.argv[2]) : join(project, 'artifacts/loader/portable/AuraDev.Loader.exe');
const expected = 'C0704AC653945BABC6BCC380C795E8E1080BA4B91F81EDDEAB759F53A0D1AE45';
const binary = await readFile(loader);
if (binary.subarray(0, 2).toString() !== 'MZ' || createHash('sha256').update(binary).digest('hex').toUpperCase() !== expected) throw new Error('The loader is not the verified 1.1.2 payload.');
const target = join(root, 'private-assets');
await mkdir(join(target, 'account'), { recursive:true });
await mkdir(join(target, 'payload'), { recursive:true });
for (const file of ['index.html', 'app.js', 'style.css']) await copyFile(join(root, 'web', file), join(target, 'account', file));
// A public brand asset is already present in the website bundle; native sources are unnecessary.
const brand = [join(project, 'website/public/media/aura.png'), join(project, 'media/aura.png')];
let copied = false;
for (const file of brand) {
  try { await copyFile(file, join(target, 'account/aura.png')); copied = true; break; } catch (error) { if (error.code !== 'ENOENT') throw error; }
}
if (!copied) throw new Error('Brand image missing: build the website first or supply the complete deployment kit.');
await copyFile(loader, join(target, 'payload/AuraDev.Loader.exe'));
try { await readFile(join(root, '.dev.vars')); }
catch (error) {
  if (error.code !== 'ENOENT') throw error;
  await writeFile(join(root, '.dev.vars'), `AUTH_PEPPER="${randomBytes(48).toString('base64url')}"\n`, { flag:'wx', mode:0o600 });
}
console.log('Prepared account UI and exact verified loader. Development secret exists only in ignored .dev.vars.');
