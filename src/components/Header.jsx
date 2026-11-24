import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher.jsx';
import { pathFor } from '../site.js';

const SECTIONS = [
  ['services', 'services'],
  ['advantages', 'adv'],
  ['process', 'process'],
  ['team', 'team'],
  ['faq', 'faq'],
];

export function BrandLink({ href, dark = false }) {
  return (
    <a href={href} className="flex flex-shrink-0 items-center gap-2">
      <img src="/images/logo-96.webp" alt="" width="40" height="40" className="h-10 w-10" />
      <span className={`text-xl font-bold tracking-tight sm:text-2xl ${dark ? 'text-white' : 'text-stone-900'}`}>
        Green <span className={dark ? 'text-brand-light' : 'text-brand'}>& Legal</span>
      </span>
    </a>
  );
}

export default function Header({ t, lang, page, onConsult }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const home = pathFor(lang);
  const anchor = (id) => (page === 'home' ? `#${id}` : `${home}#${id}`);

  const consultButton = (extra = '') =>
    onConsult ? (
      <button
        type="button"
        onClick={() => {
          setMenuOpen(false);
          onConsult();
        }}
        className={`rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark ${extra}`}
      >
        {t.nav.btn}
      </button>
    ) : (
      <a href={`${home}#contact`} className={`rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark ${extra}`}>
        {t.nav.btn}
      </a>
    );

  return (
    <header className="fixed top-0 z-50 w-full border-b border-stone-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-4">
          <BrandLink href={home} />

          <div className="hidden items-center gap-6 lg:flex">
            <nav aria-label={t.ui.mainNav} className="flex items-center gap-5">
              {SECTIONS.map(([id, key]) => (
                <a key={id} href={anchor(id)} className="text-sm font-medium text-stone-600 transition hover:text-brand">
                  {t.nav[key]}
                </a>
              ))}
            </nav>
            <LanguageSwitcher lang={lang} page={page} label={t.ui.langSwitcher} />
            {consultButton()}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <LanguageSwitcher lang={lang} page={page} label={t.ui.langSwitcher} compact />
            <button
              type="button"
              aria-label={menuOpen ? t.ui.menuClose : t.ui.menuOpen}
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? 'mobile-menu' : undefined}
              onClick={() => setMenuOpen((v) => !v)}
              className="rounded-md p-2 text-stone-600 hover:text-stone-900"
            >
              {menuOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="border-b border-stone-200 bg-white lg:hidden">
          <nav aria-label={t.ui.mainNav} className="space-y-1 px-4 pb-6 pt-2 shadow-lg">
            {SECTIONS.map(([id, key]) => (
              <a
                key={id}
                href={anchor(id)}
                onClick={() => setMenuOpen(false)}
                className="block rounded-md px-3 py-2.5 text-base font-medium text-stone-700 hover:bg-stone-50"
              >
                {t.nav[key]}
              </a>
            ))}
            {consultButton('mt-4 block w-full py-3 text-center text-base')}
          </nav>
        </div>
      )}
    </header>
  );
}
