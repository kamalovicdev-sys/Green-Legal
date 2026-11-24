// Build vaqtida (scripts/prerender.mjs) har bir sahifani statik HTML'ga aylantirish uchun.
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import App from './App.jsx';
import { MaintenancePage, NotFoundPage } from './pages/StaticPages.jsx';

export { ROUTES, SITE_URL, LANGS, urlFor } from './site.js';
export { renderHead, renderStaticHead } from './seo.js';

export function render({ lang, page }) {
  return renderToString(<App lang={lang} page={page} />);
}

export function renderStatic(kind) {
  return renderToStaticMarkup(kind === '503' ? <MaintenancePage /> : <NotFoundPage />);
}
