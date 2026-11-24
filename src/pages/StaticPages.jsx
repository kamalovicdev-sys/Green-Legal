// 404 va 503 sahifalari: JavaScript'siz, uch tilda statik HTML sifatida yaratiladi.
import { translations } from '../i18n.js';
import { CONTACT, pathFor } from '../site.js';
import { formatPhoneDisplay } from '../../shared/validation.js';

const ORDER = ['uz', 'ru', 'en'];

function Shell({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-stone-50 font-sans text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <a href="/" className="flex items-center gap-2">
            <img src="/images/logo-96.webp" alt="" width="40" height="40" className="h-10 w-10 rounded-md" />
            <span className="text-2xl font-bold tracking-tight text-stone-900">
              Green <span className="text-brand">& Legal</span>
            </span>
          </a>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-2xl rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-2xl sm:p-12">
          {children}
        </div>
      </main>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <Shell>
      <h1 className="mb-8 text-6xl font-extrabold tracking-tighter text-stone-500 sm:text-7xl">404</h1>
      {ORDER.map((lang) => {
        const t = translations[lang].notFound;
        return (
          <section key={lang} lang={lang} className="mb-6 border-b border-stone-100 pb-6 last:mb-0 last:border-0 last:pb-0">
            <h2 className="mb-2 text-2xl font-bold">{t.title}</h2>
            <p className="mb-4 text-stone-600">{t.desc}</p>
            <a href={pathFor(lang)} className="inline-block rounded-xl bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">
              {t.home}
            </a>
          </section>
        );
      })}
    </Shell>
  );
}

export function MaintenancePage() {
  return (
    <Shell>
      <h1 className="mb-8 text-6xl font-extrabold tracking-tighter text-stone-500 sm:text-7xl">503</h1>
      {ORDER.map((lang) => {
        const t = translations[lang].maintenance;
        return (
          <section key={lang} lang={lang} className="mb-6 border-b border-stone-100 pb-6 last:mb-0 last:border-0 last:pb-0">
            <h2 className="mb-2 text-2xl font-bold">{t.title}</h2>
            <p className="text-stone-600">{t.desc}</p>
          </section>
        );
      })}
      <a href="/" className="mt-4 inline-block rounded-xl bg-brand px-8 py-3.5 font-semibold text-white hover:bg-brand-dark">
        {translations.uz.maintenance.refresh} / {translations.ru.maintenance.refresh}
      </a>
      <div className="mt-8 border-t border-stone-100 pt-6">
        <p className="mb-3 text-sm font-medium text-stone-600">{translations.uz.maintenance.support}</p>
        <div className="flex flex-wrap items-center justify-center gap-4 font-bold">
          {CONTACT.phones.map((phone) => (
            <a key={phone} href={`tel:${phone}`} className="hover:text-brand">
              {formatPhoneDisplay(phone)}
            </a>
          ))}
        </div>
      </div>
    </Shell>
  );
}
