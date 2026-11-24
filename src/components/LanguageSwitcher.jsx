import { LANG_LABELS } from '../i18n.js';
import { LANGS, pathFor } from '../site.js';

const ORDER = ['uz', 'ru', 'en'].filter((l) => LANGS.includes(l));

// Har bir til — alohida URL (/, /uz/, /en/). Oddiy havolalar qidiruv tizimlari uchun ham ko'rinadi.
export default function LanguageSwitcher({ lang, page, label }) {
  const go = (e, href) => {
    // UTM/gclid parametrlari va #bo'lim saqlansin
    e.preventDefault();
    window.location.assign(href + window.location.search + window.location.hash);
  };

  return (
    <nav aria-label={label} className="flex items-center rounded-lg bg-stone-100 p-0.5 text-xs font-bold">
      {ORDER.map((l) => {
        const href = pathFor(l, page);
        const active = l === lang;
        return (
          <a
            key={l}
            href={href}
            hrefLang={l}
            lang={l}
            title={LANG_LABELS[l]}
            aria-current={active ? 'page' : undefined}
            onClick={(e) => go(e, href)}
            className={`min-w-8 rounded-md px-2 py-1.5 text-center uppercase transition ${
              active ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {l}
          </a>
        );
      })}
    </nav>
  );
}
