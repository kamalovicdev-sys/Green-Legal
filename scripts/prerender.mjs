// "vite build" dan keyin ishga tushadi: har bir til/sahifa uchun to'liq HTML,
// 404.html, 503.html va sitemap.xml yaratadi.
import { execSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SSR_DIR = path.join(ROOT, 'dist-ssr');

const ssr = await import(pathToFileURL(path.join(SSR_DIR, 'entry-server.js')).href);
const template = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
const HEAD_RE = /<!--app-head-->[\s\S]*?<!--\/app-head-->/;

if (!HEAD_RE.test(template) || !template.includes('<div id="root"></div>')) {
  throw new Error('index.html shabloni kutilgan joy belgilariga ega emas');
}

async function write(routePath, html) {
  const file = routePath.endsWith('.html') ? path.join(DIST, routePath) : path.join(DIST, routePath, 'index.html');
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, html);
  console.log('  ✓', path.relative(DIST, file));
}

// 1) Asosiy sahifalar (React keyin shu HTML'ni "jonlantiradi" — hydrate)
for (const route of ssr.ROUTES) {
  const html = template
    .replace('<html lang="ru">', `<html lang="${route.lang}">`)
    .replace(HEAD_RE, ssr.renderHead(route))
    .replace('<div id="root"></div>', `<div id="root" data-lang="${route.lang}" data-page="${route.page}">${ssr.render(route)}</div>`);
  await write(route.path, html);
}

// 2) 404 va 503 — JavaScript'siz statik sahifalar
const staticTemplate = template
  .replace(/\s*<script type="module"[^>]*><\/script>/g, '')
  .replace(/\s*<link rel="modulepreload"[^>]*>/g, '')
  .replace(/\s*<noscript>[\s\S]*?<\/noscript>/, '');
for (const kind of ['404', '503']) {
  const html = staticTemplate
    .replace('<html lang="ru">', '<html lang="uz">')
    .replace(HEAD_RE, ssr.renderStaticHead(kind))
    .replace('<div id="root"></div>', `<div id="root">${ssr.renderStatic(kind)}</div>`);
  await write(`${kind}.html`, html);
}

// 3) sitemap.xml (hreflang muqobillari bilan)
let lastmod;
try {
  lastmod = execSync('git log -1 --format=%cs', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
} catch {
  // git mavjud bo'lmasa
}
lastmod ||= new Date().toISOString().slice(0, 10);

const pages = [...new Set(ssr.ROUTES.map((r) => r.page))];
const urls = pages.flatMap((page) =>
  ssr.LANGS.map((lang) => {
    const alternates = ssr.LANGS.map(
      (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${ssr.urlFor(l, page)}"/>`,
    ).join('\n');
    return `  <url>
    <loc>${ssr.urlFor(lang, page)}</loc>
    <lastmod>${lastmod}</lastmod>
${alternates}
    <xhtml:link rel="alternate" hreflang="x-default" href="${ssr.urlFor('ru', page)}"/>
  </url>`;
  }),
);
await fs.writeFile(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`,
);
console.log('  ✓ sitemap.xml');

await fs.rm(SSR_DIR, { recursive: true, force: true });
