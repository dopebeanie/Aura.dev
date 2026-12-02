import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { marked } from 'marked';
import { paths } from './paths.mjs';

const documents = [
  { source: 'README.md', slug: 'readme', language: 'ru', title: 'Aura.dev — руководство проекта' },
  { source: 'docs/build-verification.md', slug: 'build-verification', language: 'en', title: 'Aura.dev · Build verification' },
  { source: 'docs/lua-api.md', slug: 'lua-api', language: 'en', title: 'Aura.dev · Lua API and MoonLoader' },
  { source: 'docs/feature-hotkeys.md', slug: 'feature-hotkeys', language: 'en', title: 'Aura.dev · Hotkeys and vehicle visibility' },
  { source: 'docs/cleo-runtime.md', slug: 'cleo-runtime', language: 'en', title: 'Aura.dev · CLEO runtime integration' },
  { source: 'assets/README.md', slug: 'materials', language: 'en', title: 'Aura.dev · Material provenance' },
  { source: 'docs/migration.md', slug: 'migration', language: 'en', title: 'Aura.dev · Migration notes' },
  { source: 'docs/licensing.md', slug: 'licensing', language: 'en', title: 'Aura.dev · Licensing notes' },
  { source: 'tests/lua/README.md', slug: 'lua-tests', language: 'en', title: 'Aura.dev · Manual Lua smoke tests' },
];
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const settingsScript = `<script>try{const t=localStorage.getItem('aura.website.theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}</script>`;

export async function prepareDocuments(output, base = '/', siteConfig = {}) {
  const { root, project } = paths;
  const target = join(output, 'docs');
  await mkdir(target, { recursive: true });
  await copyFile(join(root, 'docs.css'), join(output, 'docs.css'));
  await copyFile(join(project, 'docs', 'screenshots', 'manifest.json'), join(target, 'manifest.json'));
  const sourceMap = new Map(documents.map(doc => [resolve(project, doc.source).toLowerCase(), doc]));

  for (const doc of documents) {
    const source = join(project, doc.source);
    const text = (await readFile(source, 'utf8')).replace(/^\uFEFF/, '');
    const renderer = new marked.Renderer();
    const localReference = href => {
      let decoded;
      try { decoded = decodeURIComponent(href); } catch { return {}; }
      const [pathname, hash] = decoded.split('#');
      const destination = resolve(dirname(source), pathname);
      const mapped = sourceMap.get(destination.toLowerCase());
      if (mapped) return { href: `${base}docs/${mapped.slug}.html${hash ? `#${encodeURIComponent(hash)}` : ''}` };
      if (destination.toLowerCase() === join(project, 'docs', 'screenshots', 'manifest.json').toLowerCase()) return { href: `${base}docs/manifest.json` };
      if (dirname(destination).toLowerCase() === join(project, 'docs', 'screenshots').toLowerCase() && destination.endsWith('.png')) return { href: `${base}media/${basename(destination)}` };
      if (destination.toLowerCase() === join(project, 'assets', 'brand', 'aura.png').toLowerCase()) return { href: `${base}media/aura.png` };
      // A source file is not an available web route. Never disguise a README link as source code.
      const sourcePath = relative(project, destination).replaceAll('\\', '/');
      if (siteConfig.repositoryUrl?.includes('github.com/') && !sourcePath.startsWith('..')) return { local: true };
      return { local: true };
    };
  renderer.link = function ({ href, title, tokens }) {
      const label = this.parser.parseInline(tokens);
      let url = href || '';
      if (!/^(?:https?:\/\/|#)/i.test(url)) {
        const reference = localReference(url);
        if (!reference.href) {
          const note = doc.language === 'ru' ? 'локальный исходник' : 'local source';
          return `<span class="source-reference" title="${note}">${label} <small>(${note})</small></span>`;
        }
        url = reference.href;
      }
      return `<a href="${escape(url)}"${title ? ` title="${escape(title)}"` : ''}>${label}</a>`;
    };
    renderer.image = ({ href, text: alt }) => {
      const ref = localReference(href || '');
      if (!ref.href) return `<span>${escape(alt || '')}</span>`;
      const filename = basename((href || '').split('#')[0]);
      const screenshot = filename.endsWith('.png') && filename !== 'aura.png';
      return `<figure><a class="document-image" href="${escape(ref.href)}" target="_blank" rel="noreferrer"><img src="${escape(ref.href)}" alt="${escape(alt || 'Aura.dev')}" loading="lazy"></a>${screenshot ? `<figcaption>${doc.language === 'ru' ? 'Оригинальный DX9-снимок из стенда · демонстрационные данные · без игровой сессии.' : 'Original DX9 harness capture · demonstration data · no game session.'}</figcaption>` : ''}</figure>`;
    };
    renderer.heading = function ({ tokens, depth, text: heading }) {
      const id = heading.toLowerCase().replace(/<[^>]*>/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
      return `<h${depth} id="${escape(id)}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
    };
    let body = await marked.parse(text, { renderer, gfm: true });
    // The main README has a small authored HTML brand header. Correct its one relative image.
    body = body.replace(/src="assets\/brand\/aura\.png"/g, `src="${base}media/aura.png"`);
    const languageNote = doc.language === 'ru'
      ? 'Исходная документация проекта на русском. Данные витрины локализованы отдельно.'
      : 'Original project documentation in English. The website content is localized separately.';
    const back = doc.language === 'ru' ? '← На витрину' : '← Back to the website';
    const html = `<!doctype html><html lang="${doc.language}" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${escape(doc.title)}"><title>${escape(doc.title)}</title><link rel="icon" href="${base}media/aura.png" type="image/png"><link rel="stylesheet" href="${base}docs.css">${settingsScript}</head><body><header class="docs-bar"><a class="docs-brand" href="${base}${doc.language === 'en' ? 'en/' : ''}">AURA.DEV</a><a href="${base}${doc.language === 'en' ? 'en/' : ''}">${back}</a></header><main class="docs-main"><p class="docs-source">${languageNote}</p><article>${body}</article></main></body></html>`;
    await writeFile(join(target, `${doc.slug}.html`), html, 'utf8');
    await copyFile(source, join(target, `${doc.slug}.md`));
  }
}
