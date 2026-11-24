import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import { pathFor } from '../site.js';

export default function PrivacyPage({ t, lang }) {
  const p = t.privacy;
  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900">
      <a
        href="#main"
        className="sr-only z-[120] rounded-lg bg-white px-4 py-2 font-semibold text-stone-900 shadow focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t.ui.skip}
      </a>
      <Header t={t} lang={lang} page="privacy" />
      <main id="main" className="mx-auto max-w-3xl px-4 pb-20 pt-32 sm:px-6 lg:px-8">
        <h1 className="mb-6 text-4xl font-extrabold text-stone-900">{p.title}</h1>
        <p className="mb-10 text-lg leading-relaxed text-stone-700">{p.intro}</p>
        {p.sections.map((s) => (
          <section key={s.h} className="mb-8">
            <h2 className="mb-3 text-2xl font-bold text-stone-900">{s.h}</h2>
            {s.p.map((para) => (
              <p key={para} className="mb-3 leading-relaxed text-stone-700">
                {para}
              </p>
            ))}
          </section>
        ))}
        <p className="mt-10 text-sm text-stone-600">{p.updated}</p>
        <a href={pathFor(lang)} className="mt-6 inline-block font-semibold text-brand-dark underline underline-offset-2 hover:text-brand">
          {p.back}
        </a>
      </main>
      <Footer t={t} lang={lang} />
    </div>
  );
}
