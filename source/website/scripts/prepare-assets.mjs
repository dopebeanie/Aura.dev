import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { loadEnv } from 'vite';
import { paths, normalizeBase } from './paths.mjs';
import { prepareDocuments } from './documents.mjs';

export async function prepareAssets() {
  const { root, project } = paths;
  const output = join(root, 'public');
  const media = join(output, 'media');
  const docs = join(output, 'docs');
  await mkdir(media, { recursive: true });
  await mkdir(docs, { recursive: true });
  const manifestSource = join(project, 'docs', 'screenshots', 'manifest.json');
  const manifest = JSON.parse((await readFile(manifestSource, 'utf8')).replace(/^\uFEFF/, ''));
  if (manifest.files.length < 23 || manifest.gameSession !== false || manifest.modified !== false || new Set(manifest.files.map(entry => entry.file)).size !== manifest.files.length) {
    throw new Error('Unexpected screenshot provenance. Review the source manifest before changing website media.');
  }
  let variants = 0;
  for (const entry of manifest.files) {
    const original = await readFile(join(project, 'docs', 'screenshots', entry.file));
    const sha256 = createHash('sha256').update(original).digest('hex').toUpperCase();
    const { width, height } = await sharp(original).metadata();
    if (sha256 !== entry.sha256 || original.length !== entry.bytes || width !== entry.width || height !== entry.height) {
      throw new Error(`Screenshot does not match its manifest: ${entry.file}`);
    }
    const id = entry.file.replace(/\.png$/, '');
    const widths = [...new Set([400, 640, 960, 1280].filter(value => value <= width).concat(width))];
    for (const target of widths) {
      await sharp(original).resize({ width: target, withoutEnlargement: true }).webp({ quality: 88, effort: 5 }).toFile(join(media, `${id}-${target}.webp`));
      variants++;
    }
    await writeFile(join(media, entry.file), original);
  }
  await copyFile(join(project, 'assets', 'brand', 'aura.png'), join(media, 'aura.png'));
  await copyFile(manifestSource, join(docs, 'manifest.json'));

  const licensePackages = ['react', 'react-dom', '@fontsource-variable/manrope', 'lucide-react'];
  const licenses = [];
  for (const name of licensePackages) {
    const directory = join(root, 'node_modules', ...name.split('/'));
    const files = await readdir(directory);
    const license = files.find(file => /^(LICENSE|OFL)(?:\.txt|\.md)?$/i.test(file));
    if (!license) throw new Error(`Missing upstream license for ${name}`);
    licenses.push(`## ${name}\n\n${await readFile(join(directory, license), 'utf8')}`);
  }
  await mkdir(join(output, 'licenses'), { recursive: true });
  await writeFile(join(output, 'licenses', 'third-party-licenses.txt'), licenses.join('\n\n'), 'utf8');
  const base = normalizeBase(loadEnv('production', root, 'VITE_').VITE_BASE_PATH);
  await prepareDocuments(output, base);
  console.log(`Verified and copied ${manifest.files.length} original PNGs; generated ${variants} responsive WebP copies.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await prepareAssets();
