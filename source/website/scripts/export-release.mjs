import { cp, copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { paths } from './paths.mjs';

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const destination = process.argv[2] ? resolve(process.argv[2]) : join(paths.project, 'artifacts/website', `delivery-${stamp}`);
await mkdir(dirname(destination), {recursive:true});
await mkdir(destination); // Fail rather than overwrite an earlier delivery.
await cp(join(paths.root, 'dist'), join(destination, 'github-pages'), {recursive:true});
const source = join(destination, 'source');
await mkdir(source);
const website = join(source, 'website');
await mkdir(website);
for (const file of ['src','scripts','deployment','tests/unit','tests/e2e/website.spec.ts','tests/e2e/access.spec.ts','public/account-config.json','package.json','package-lock.json','tsconfig.json','vite.config.ts','playwright.config.ts','docs.css','index.html','.env.example','.env.production','.gitignore','README.md']) {
  await cp(join(paths.root, file), join(website, file), {recursive:true});
}
const serviceSource = resolve(paths.root, '../account-service');
const service = join(source, 'account-service');
await mkdir(service);
for (const file of ['src','web','scripts','tests','migrations','package.json','package-lock.json','playwright.config.mjs','wrangler.jsonc','.gitignore','README.md']) await cp(join(serviceSource, file), join(service, file), {recursive:true});

const content = join(source, 'content');
const docs = ['README.md','docs/build-verification.md','docs/lua-api.md','docs/feature-hotkeys.md','docs/cleo-runtime.md','assets/README.md','docs/migration.md','docs/licensing.md','tests/lua/README.md','assets/brand/aura.png','docs/screenshots/manifest.json'];
const manifest = JSON.parse((await readFile(join(paths.project, 'docs/screenshots/manifest.json'), 'utf8')).replace(/^\uFEFF/,''));
docs.push(...manifest.files.map(entry=>`docs/screenshots/${entry.file}`));
for (const file of docs) { await mkdir(dirname(join(content,file)), {recursive:true}); await copyFile(join(paths.project,file),join(content,file)); }
await mkdir(join(destination,'private-loader'));
for (const file of ['AuraDev.Loader.exe','README.txt','LICENSE.imgui.txt']) await copyFile(join(paths.project,'artifacts/loader/portable',file),join(destination,'private-loader',file));
for (const file of ['Connect-Account.ps1','Publish-Pages.ps1','DEPLOY-RU.md']) await copyFile(join(paths.root,'deployment',file),join(destination,file));
const entries=[];
async function inspect(folder, prefix='') {
  for (const entry of await readdir(folder,{withFileTypes:true})) {
    const path=`${prefix}${entry.name}`;
    if (entry.isDirectory()) await inspect(join(folder,entry.name),`${path}/`);
    else {
      if (/node_modules|\.dev\.vars|fixture\.json|\.env\.local|\.wrangler/.test(path)) throw new Error(`Private/local file in delivery: ${path}`);
      if (path.startsWith('github-pages/') && /\.(exe|asi|dll|pdb)$/i.test(path)) throw new Error('Binary in public site.');
      const bytes=await readFile(join(folder,entry.name));
      entries.push({file:path,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
    }
  }
}
await inspect(destination);
await writeFile(join(destination,'manifest.json'),JSON.stringify({createdAt:new Date().toISOString(),repository:'https://github.com/dopebeanie/Aura.dev',site:'https://dopebeanie.github.io/Aura.dev/',published:false,cloudflareDeployed:false,files:entries},null,2));
console.log(`Delivery created: ${destination}\nPublic files: ${entries.filter(file=>file.file.startsWith('github-pages/')).length}\nNo remote service was published.`);
