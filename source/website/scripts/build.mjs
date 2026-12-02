import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, loadEnv } from 'vite';
import { paths, normalizeBase } from './paths.mjs';
import { prepareAssets } from './prepare-assets.mjs';
import { prepareDocuments } from './documents.mjs';

const { root } = paths;
const output = join(root, 'dist');
const ssrOutput = join(root, '.ssr');
const base = normalizeBase(loadEnv('production', root, 'VITE_').VITE_BASE_PATH);
const template = await readFile(join(root, 'index.html'), 'utf8');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

await prepareAssets();
// Only generated website directories are cleared; native sources and media are read-only.
await rm(ssrOutput, { recursive: true, force: true });
await build({
  root, base, configFile: join(root, 'vite.config.ts'), mode: 'production', publicDir: false,
  build: { ssr: 'src/entry-server.tsx', outDir: ssrOutput, rollupOptions: { output: { entryFileNames: 'entry-server.js' } } },
});
const { render, siteConfig } = await import(pathToFileURL(join(ssrOutput, 'entry-server.js')).href);
await build({
  root, base, configFile: join(root, 'vite.config.ts'), mode: 'production',
  build: { outDir: output, emptyOutDir: true, manifest: true, cssCodeSplit: false,
    rollupOptions: { input: join(root, 'src', 'main.tsx') } },
});
const manifest = JSON.parse(await readFile(join(output, '.vite', 'manifest.json'), 'utf8'));
const entry = manifest['src/main.tsx'];
if (!entry?.file) throw new Error('The client build is missing its JavaScript entry.');
const stylesheet = entry.css?.[0] || Object.values(manifest).find(item => item.file?.endsWith('.css'))?.file;
if (!stylesheet) throw new Error('The client build is missing its compiled stylesheet.');
const styles = `<link rel="stylesheet" href="${base}${stylesheet}">`;
const script = `<script type="module" src="${base}${entry.file}"></script>`;
const font = (await readdir(join(output, 'assets'))).find(name => name.startsWith('manrope-latin-wght-normal-') && name.endsWith('.woff2'));

function page(language, is404 = false) {
  const english = language === 'en';
  const title = is404
    ? english ? 'Aura.dev — Page not found' : 'Aura.dev — Страница не найдена'
    : english ? 'Aura.dev — your style. Your San Andreas.' : 'Aura.dev — твой стиль. Твой San Andreas.';
  const description = english
    ? 'Aura.dev is an ASI cheat for GTA: San Andreas / SA-MP. Explore aiming, ESP, visual effects, real menu screenshots and the installation guide.'
    : 'Aura.dev — ASI-чит для GTA: San Andreas / SA-MP. Изучи прицеливание, ESP, визуальные эффекты, реальные снимки меню и руководство по установке.';
  const extras = [];
  if (is404) extras.push('<meta name="robots" content="noindex">');
  if (font) extras.push(`<link rel="preload" href="${base}assets/${font}" as="font" type="font/woff2" crossorigin>`);
  if (siteConfig.siteUrl && !is404) {
    const home = `${siteConfig.siteUrl}${base}`;
    const canonical = `${home}${english ? 'en/' : ''}`;
    extras.push(
      `<link rel="canonical" href="${escape(canonical)}">`,
      `<link rel="alternate" hreflang="ru" href="${escape(home)}">`,
      `<link rel="alternate" hreflang="en" href="${escape(`${home}en/`)}">`,
      `<meta property="og:url" content="${escape(canonical)}">`,
      `<meta property="og:image" content="${escape(`${home}media/menu-night-ru.png`)}">`,
      '<meta property="og:image:width" content="1280">',
      '<meta property="og:image:height" content="720">',
      `<meta property="og:image:alt" content="${english ? 'Aura.dev Russian dark menu, isolated DX9 harness with demonstration preview data.' : 'Тёмное русское меню Aura.dev из DX9-стенда с демонстрационными данными.'}">`,
      '<meta name="twitter:card" content="summary_large_image">',
    );
  }
  return template
    .replace('<html lang="ru"', `<html lang="${language}"`)
    .replace('<body>', `<body${is404 ? ' data-page="404"' : ''}>`)
    .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${escape(description)}">`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${escape(title)}">`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${escape(description)}">`)
    .replace(/<meta property="og:locale" content="[^"]*"\s*\/?>/, `<meta property="og:locale" content="${english ? 'en_US' : 'ru_RU'}">`)
    .replaceAll('%BASE_URL%', base)
    .replace('</head>', `    ${extras.join('\n    ')}\n    ${styles}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${render(language, is404)}</div>`)
    .replace(/\s*<script type="module" src="\/src\/main\.tsx"><\/script>/, '')
    .replace('</body>', `  ${script}\n</body>`);
}

for (const [language, destination, is404] of [
  ['ru', 'index.html', false], ['en', 'en/index.html', false],
  ['ru', '404.html', true], ['en', 'en/404.html', true],
]) {
  await mkdir(dirname(join(output, destination)), { recursive: true });
  await writeFile(join(output, destination), page(language, is404), 'utf8');
}
await prepareDocuments(output, base, siteConfig);
await writeFile(join(output, '.nojekyll'), '', 'utf8');

if (siteConfig.siteUrl) {
  const home = `${siteConfig.siteUrl}${base}`;
  // Anchors are not separate pages. Include only the two real locale documents.
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${['', 'en/'].map(locale => `  <url><loc>${escape(`${home}${locale}`)}</loc><xhtml:link rel="alternate" hreflang="ru" href="${escape(home)}"/><xhtml:link rel="alternate" hreflang="en" href="${escape(`${home}en/`)}"/></url>`).join('\n')}\n</urlset>`;
  await writeFile(join(output, 'sitemap.xml'), sitemap, 'utf8');
  await writeFile(join(output, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${home}sitemap.xml\n`, 'utf8');
} else {
  await writeFile(join(output, 'robots.txt'), 'User-agent: *\nAllow: /\n# No public domain has been configured; no sitemap URL is assumed.\n', 'utf8');
}
await rm(join(output, '.vite'), { recursive: true, force: true });
await rm(ssrOutput, { recursive: true, force: true });
console.log(`Static RU/EN pages, localized 404 pages and project documents built. Public domain: ${siteConfig.siteUrl || 'not configured'}.`);
