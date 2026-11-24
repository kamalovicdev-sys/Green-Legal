import LandingPage from './pages/LandingPage.jsx';
import PrivacyPage from './pages/PrivacyPage.jsx';
import { translations } from './i18n.js';

export default function App({ lang, page }) {
  const t = translations[lang] || translations.ru;
  return page === 'privacy' ? <PrivacyPage t={t} lang={lang} /> : <LandingPage t={t} lang={lang} />;
}
