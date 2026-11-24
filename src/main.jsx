import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { parsePath } from './site.js';
import { captureAttribution } from './lib/attribution.js';
import { initAnalytics } from './lib/analytics.js';

captureAttribution();
initAnalytics();

const root = document.getElementById('root');
// Prerender qilingan sahifada til va sahifa data-atributlarda; dev rejimida URL'dan olinadi.
const { lang, page } = root.dataset.lang ? root.dataset : parsePath(window.location.pathname);
document.documentElement.lang = lang;

const app = (
  <StrictMode>
    <App lang={lang} page={page} />
  </StrictMode>
);

if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
