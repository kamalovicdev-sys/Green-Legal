import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowUp, MessageCircle, MessageSquare, Phone, Send, X } from 'lucide-react';
import { CONTACT } from '../site.js';

const bubble =
  'relative flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg transition-transform hover:scale-110 sm:h-14 sm:w-14 group';
const tip =
  'pointer-events-none absolute right-16 whitespace-nowrap rounded bg-white px-3 py-1.5 text-sm font-bold text-stone-800 opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100';

export default function FloatingContacts({ t }) {
  const [open, setOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <AnimatePresence>
        {showTop && !open && (
          <m.button
            type="button"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label={t.ui.scrollTop}
            className="fixed bottom-24 right-6 z-[80] flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white shadow-2xl transition-all hover:-translate-y-1 hover:bg-brand-dark sm:bottom-28 sm:right-8 sm:h-14 sm:w-14"
          >
            <ArrowUp className="h-6 w-6" aria-hidden="true" />
          </m.button>
        )}
      </AnimatePresence>

      <div className="fixed bottom-6 right-6 z-[90] flex flex-col items-start gap-3 sm:bottom-8 sm:right-8">
        <AnimatePresence>
          {open && (
            <m.div
              id="floating-contacts"
              initial={{ opacity: 0, y: 20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.8 }}
              className="mb-2 flex flex-col gap-3"
            >
              <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={t.social.wa} className={`${bubble} bg-green-700`}>
                <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                <span className={tip} aria-hidden="true">{t.social.wa}</span>
              </a>
              <a href={CONTACT.telegram} target="_blank" rel="noopener noreferrer" aria-label={t.social.tg} className={`${bubble} bg-[#0077b5]`}>
                <Send className="-ml-1 mt-1 h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                <span className={tip} aria-hidden="true">{t.social.tg}</span>
              </a>
              <a href={`tel:${CONTACT.phones[0]}`} aria-label={t.social.phone} className={`${bubble} bg-brand`}>
                <Phone className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                <span className={tip} aria-hidden="true">{t.social.phone}</span>
              </a>
            </m.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={open ? 'floating-contacts' : undefined}
          aria-label={open ? t.ui.contactClose : t.ui.contactOpen}
          className={`flex h-12 w-12 items-center justify-center rounded-full text-white shadow-2xl transition-transform duration-300 sm:h-14 sm:w-14 ${
            open ? 'rotate-45 bg-red-600' : 'bg-brand hover:scale-105 hover:bg-brand-dark'
          }`}
        >
          {open ? <X className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" /> : <MessageCircle className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />}
        </button>
      </div>
    </>
  );
}
