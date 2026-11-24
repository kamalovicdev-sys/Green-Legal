import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Languages } from 'lucide-react';
import { LANG_LABELS } from '../i18n.js';
import { LANGS, pathFor } from '../site.js';

const ORDER = ['uz', 'ru', 'en'].filter((l) => LANGS.includes(l));

// UTM/gclid parametrlari va #bo'lim til almashganda ham saqlansin
function go(e, href) {
  e.preventDefault();
  window.location.assign(href + window.location.search + window.location.hash);
}

// Mobil uchun ixcham variant: ikonka + joriy til, bosilganda ro'yxat ochiladi.
function CompactSwitcher({ lang, page, label }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <nav aria-label={label} ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? 'lang-menu' : undefined}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 rounded-lg bg-stone-100 px-2 py-1.5 text-xs font-bold uppercase text-stone-900"
      >
        <Languages className="h-4 w-4 text-stone-600" aria-hidden="true" />
        <span className="sr-only">{label}: </span>
        {lang}
        <ChevronDown className={`h-3.5 w-3.5 text-stone-600 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <ul id="lang-menu" className="anim-pop absolute right-0 top-full z-50 mt-2 w-40 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 shadow-xl">
          {ORDER.map((l) => {
            const href = pathFor(l, page);
            return (
              <li key={l}>
                <a
                  href={href}
                  hrefLang={l}
                  lang={l}
                  aria-current={l === lang ? 'page' : undefined}
                  onClick={(e) => go(e, href)}
                  className={`flex items-center justify-between px-4 py-2.5 text-sm ${
                    l === lang ? 'bg-stone-100 font-semibold text-stone-900' : 'text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  {LANG_LABELS[l]}
                  <span className="text-xs font-bold uppercase text-stone-600">{l}</span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </nav>
  );
}

// Har bir til — alohida URL (/, /uz/, /en/). Oddiy havolalar qidiruv tizimlari uchun ham ko'rinadi.
export default function LanguageSwitcher({ lang, page, label, compact = false }) {
  if (compact) return <CompactSwitcher lang={lang} page={page} label={label} />;

  return (
    <nav aria-label={label} className="flex items-center rounded-lg bg-stone-100 p-0.5 text-xs font-bold">
      <Languages className="mx-1.5 h-4 w-4 text-stone-600" aria-hidden="true" />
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
