import { LazyMotion, MotionConfig } from 'framer-motion';
import LandingPage from './pages/LandingPage.jsx';
import PrivacyPage from './pages/PrivacyPage.jsx';
import { translations } from './i18n.js';

const loadFeatures = () => import('./lib/motion-features.js').then((mod) => mod.default);

export default function App({ lang, page }) {
  const t = translations[lang] || translations.ru;
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadFeatures} strict>
        {page === 'privacy' ? <PrivacyPage t={t} lang={lang} /> : <LandingPage t={t} lang={lang} />}
      </LazyMotion>
    </MotionConfig>
  );
}
