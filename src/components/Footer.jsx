import { useState } from 'react';
import { Clock, ExternalLink, MapPin } from 'lucide-react';
import { BrandLink } from './Header.jsx';
import { CONTACT, pathFor } from '../site.js';

// Yandex xarita faqat bosilganda yuklanadi (sahifa tezligi uchun).
function MapEmbed({ t }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative h-64 min-h-[250px] overflow-hidden rounded-xl border border-stone-800 bg-stone-900 shadow-lg lg:h-auto">
      {show ? (
        <iframe
          src={CONTACT.mapEmbed}
          title={t.footer.mapTitle}
          className="absolute inset-0 h-full w-full border-0"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <MapPin className="h-10 w-10 text-brand-light" aria-hidden="true" />
          <p className="text-stone-300">{t.footer.address}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setShow(true)}
              className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              {t.footer.mapButton}
            </button>
            <a
              href={CONTACT.mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-700 px-5 py-2.5 text-sm font-semibold text-stone-200 transition hover:bg-stone-800"
            >
              {t.footer.mapLink} <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Footer({ t, lang }) {
  return (
    <footer className="border-t border-stone-800 bg-stone-950 pt-16 text-stone-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div>
            <div className="mb-6">
              <BrandLink href={pathFor(lang)} dark />
            </div>
            <p className="mb-8 max-w-md text-stone-400">{t.footer.desc}</p>
            <address className="space-y-4 not-italic">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 flex-shrink-0 text-brand-light" aria-hidden="true" />
                <p>{t.footer.address}</p>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 flex-shrink-0 text-brand-light" aria-hidden="true" />
                <p>{t.footer.hours}</p>
              </div>
            </address>
          </div>
          <MapEmbed t={t} />
        </div>
        <div className="flex flex-col items-center justify-between gap-3 border-t border-stone-800 py-8 text-sm text-stone-400 sm:flex-row">
          <p>
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span> Green&Legal. {t.footer.rights}
          </p>
          <a href={pathFor(lang, 'privacy')} className="underline-offset-2 hover:text-white hover:underline">
            {t.footer.privacy}
          </a>
        </div>
      </div>
    </footer>
  );
}
