import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import {
  Briefcase, Calculator, CheckCircle, ChevronDown, ChevronRight, FileText, Mail, Phone, Scale,
  ShieldCheck, UserCheck, Users,
} from 'lucide-react';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import LeadForm from '../components/LeadForm.jsx';
import FloatingContacts from '../components/FloatingContacts.jsx';
import Toast, { useToast } from '../components/Toast.jsx';
import { fadeInUp, reveal, stagger } from '../lib/motion.js';
import { formatPhoneDisplay } from '../../shared/validation.js';
import { CONTACT } from '../site.js';
import images from '../data/images.json';

// Uchrashuv oynasi alohida chunk: faqat kerak bo'lganda yuklanadi.
const loadModal = () => import('../components/AppointmentModal.jsx');
const AppointmentModal = lazy(loadModal);

const srcSet = (list) => list.map((s) => `${s.src} ${s.w}w`).join(', ');

function SectionTitle({ title, desc, className = 'mb-16' }) {
  return (
    <m.div {...reveal} variants={fadeInUp} className={`text-center ${className}`}>
      <h2 className="mb-4 text-3xl font-bold text-stone-900">{title}</h2>
      <p className="mx-auto max-w-2xl text-lg text-stone-600">{desc}</p>
    </m.div>
  );
}

export default function LandingPage({ t, lang }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const { toast, showToast } = useToast();
  const openModal = useCallback(() => setModalOpen(true), []);
  const closeModal = useCallback(() => setModalOpen(false), []);

  // Modal kodini sahifa bo'sh turganda oldindan yuklab qo'yamiz
  useEffect(() => {
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 2000));
    idle(() => loadModal());
  }, []);

  const services = [
    { icon: Briefcase, title: t.services.s1Title, desc: t.services.s1Desc },
    { icon: FileText, title: t.services.s2Title, desc: t.services.s2Desc },
    { icon: Scale, title: t.services.s3Title, desc: t.services.s3Desc },
    { icon: ShieldCheck, title: t.services.s4Title, desc: t.services.s4Desc },
    { icon: Calculator, title: t.services.s5Title, desc: t.services.s5Desc },
    { icon: UserCheck, title: t.services.s6Title, desc: t.services.s6Desc },
  ];
  const advantages = [
    { title: t.adv.a1Title, desc: t.adv.a1Desc },
    { title: t.adv.a2Title, desc: t.adv.a2Desc },
    { title: t.adv.a3Title, desc: t.adv.a3Desc },
  ];
  const steps = [
    { title: t.process.p1Title, desc: t.process.p1Desc },
    { title: t.process.p2Title, desc: t.process.p2Desc },
    { title: t.process.p3Title, desc: t.process.p3Desc },
    { title: t.process.p4Title, desc: t.process.p4Desc },
  ];
  const members = [
    { name: t.team.t1Name, role: t.team.t1Role, desc: t.team.t1Desc, img: images.team[0] },
    { name: t.team.t2Name, role: t.team.t2Role, desc: t.team.t2Desc, img: images.team[1] },
    { name: t.team.t3Name, role: t.team.t3Role, desc: t.team.t3Desc, img: images.team[2] },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-stone-50 font-sans text-stone-900">
      <a
        href="#main"
        className="sr-only z-[120] rounded-lg bg-white px-4 py-2 font-semibold text-stone-900 shadow focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t.ui.skip}
      </a>
      <Toast toast={toast} />
      <Header t={t} lang={lang} page="home" onConsult={openModal} />

      <main id="main">
        {/* HERO — LCP elementi, shuning uchun animatsiyasiz darhol ko'rinadi */}
        <section className="relative bg-white pb-20 pt-32 lg:pb-32 lg:pt-48">
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-stone-100 px-3 py-1 text-sm font-semibold text-brand-dark">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" /> {t.hero.badge}
              </p>
              <h1 className="mb-6 text-4xl font-extrabold leading-tight text-stone-900 sm:text-5xl lg:text-6xl">
                {t.hero.title1} <span className="text-brand">{t.hero.title2}</span>
              </h1>
              <p className="mb-10 max-w-2xl text-lg text-stone-600 sm:text-xl">{t.hero.desc}</p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <button
                  type="button"
                  onClick={openModal}
                  className="inline-flex items-center justify-center rounded-lg bg-brand px-6 py-3.5 font-semibold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-dark"
                >
                  {t.hero.btn1} <ChevronRight className="ml-2 h-5 w-5" aria-hidden="true" />
                </button>
                <a
                  href={`tel:${CONTACT.phones[0]}`}
                  className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-6 py-3.5 font-semibold text-stone-800 transition hover:bg-stone-50"
                >
                  <Phone className="mr-2 h-5 w-5 text-stone-600" aria-hidden="true" /> {formatPhoneDisplay(CONTACT.phones[0])}
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* XIZMATLAR */}
        <section id="services" className="border-t border-stone-200 bg-stone-50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionTitle title={t.services.title} desc={t.services.desc} />
            <m.ul {...reveal} variants={stagger} className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => (
                <m.li
                  key={s.title}
                  variants={fadeInUp}
                  className="group rounded-2xl border border-stone-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:border-brand/50 hover:shadow-xl"
                >
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-stone-100 transition group-hover:bg-brand">
                    <s.icon className="h-7 w-7 text-brand transition group-hover:text-white" aria-hidden="true" />
                  </div>
                  <h3 className="mb-3 text-xl font-bold text-stone-900">{s.title}</h3>
                  <p className="text-sm leading-relaxed text-stone-600">{s.desc}</p>
                </m.li>
              ))}
            </m.ul>
          </div>
        </section>

        {/* AFZALLIKLAR */}
        <section id="advantages" className="overflow-hidden bg-brand py-20 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
              <m.div {...reveal} variants={fadeInUp}>
                <h2 className="mb-6 text-3xl font-bold">{t.adv.title}</h2>
                <p className="mb-8 text-lg text-white">{t.adv.desc}</p>
                <m.ul {...reveal} variants={stagger} className="space-y-6">
                  {advantages.map((a) => (
                    <m.li key={a.title} variants={fadeInUp} className="flex gap-4">
                      <CheckCircle className="mt-1 h-6 w-6 flex-shrink-0 text-white" aria-hidden="true" />
                      <div>
                        <h3 className="mb-1 text-xl font-semibold">{a.title}</h3>
                        <p className="text-sm text-white">{a.desc}</p>
                      </div>
                    </m.li>
                  ))}
                </m.ul>
              </m.div>

              <m.div
                className="relative"
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              >
                <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-2xl bg-brand-dark opacity-60" />
                <img
                  src={images.advantages.srcset[1].src}
                  srcSet={srcSet(images.advantages.srcset)}
                  sizes="(min-width: 1280px) 584px, (min-width: 1024px) 45vw, calc(100vw - 2rem)"
                  width={images.advantages.width}
                  height={images.advantages.height}
                  alt={t.ui.advImage}
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 h-auto w-full rounded-2xl object-cover shadow-2xl"
                />
              </m.div>
            </div>
          </div>
        </section>

        {/* JARAYON */}
        <section id="process" className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionTitle title={t.process.title} desc={t.process.desc} />
            <m.ol {...reveal} variants={stagger} className="relative grid grid-cols-1 gap-8 md:grid-cols-4">
              <li aria-hidden="true" className="absolute left-0 top-8 -z-10 hidden h-0.5 w-full bg-stone-200 md:block" />
              {steps.map((s, i) => (
                <m.li key={s.title} variants={fadeInUp} className="relative bg-white px-4 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand text-2xl font-bold text-white shadow-lg ring-4 ring-white">
                    {i + 1}
                  </div>
                  <h3 className="mb-2 text-xl font-bold text-stone-900">{s.title}</h3>
                  <p className="text-sm text-stone-600">{s.desc}</p>
                </m.li>
              ))}
            </m.ol>
          </div>
        </section>

        {/* JAMOA */}
        <section id="team" className="border-t border-stone-200 bg-stone-50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionTitle title={t.team.title} desc={t.team.desc} />
            <m.ul {...reveal} variants={stagger} className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {members.map((p) => (
                <m.li
                  key={p.name}
                  variants={fadeInUp}
                  className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-xl"
                >
                  <img
                    src={p.img.srcset[1].src}
                    srcSet={srcSet(p.img.srcset)}
                    sizes="(min-width: 1280px) 284px, (min-width: 1024px) 22vw, (min-width: 640px) 45vw, calc(100vw - 2rem)"
                    width={p.img.width}
                    height={p.img.height}
                    alt={`${p.name} — ${p.role}, Green&Legal`}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/5] w-full bg-stone-100 object-cover object-center sm:aspect-square md:aspect-[4/5]"
                  />
                  <div className="flex-1 p-6">
                    <h3 className="text-xl font-bold text-stone-900">{p.name}</h3>
                    <p className="mb-3 font-semibold text-brand">{p.role}</p>
                    <p className="text-sm text-stone-600">{p.desc}</p>
                  </div>
                </m.li>
              ))}
              <m.li variants={fadeInUp} className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-xl">
                <div className="flex aspect-[4/5] w-full flex-col items-center justify-center bg-stone-100 text-stone-600 sm:aspect-square md:aspect-[4/5]">
                  <Users className="mb-2 h-16 w-16" aria-hidden="true" />
                  <span className="font-medium">{t.team.t4Badge}</span>
                </div>
                <div className="flex-1 p-6">
                  <h3 className="text-xl font-bold text-stone-900">{t.team.t4Title}</h3>
                  <p className="mb-3 font-semibold text-brand">{t.team.t4Role}</p>
                  <p className="text-sm text-stone-600">{t.team.t4Desc}</p>
                </div>
              </m.li>
            </m.ul>
          </div>
        </section>

        {/* HAMKORLAR */}
        <section id="partners" className="border-t border-stone-200 bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionTitle title={t.partners.title} desc={t.partners.desc} className="mb-12" />
            <m.ul {...reveal} variants={stagger} className="grid grid-cols-2 items-center gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {images.partners.map((p) => (
                <m.li
                  key={p.slug}
                  variants={fadeInUp}
                  className="flex h-32 w-full items-center justify-center rounded-lg border border-stone-200 bg-stone-100 p-5 grayscale transition-all duration-300 hover:border-brand/30 hover:bg-white hover:grayscale-0"
                >
                  <img
                    src={p.src}
                    width={p.width}
                    height={p.height}
                    alt={`${p.name} ${t.ui.partnerLogo}`}
                    loading="lazy"
                    decoding="async"
                    className="h-auto max-h-full w-auto max-w-full object-contain"
                  />
                </m.li>
              ))}
            </m.ul>
          </div>
        </section>

        {/* SAVOL-JAVOB — javoblar har doim HTML ichida (qidiruv tizimlari uchun) */}
        <section id="faq" className="border-t border-stone-200 bg-stone-50 py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <SectionTitle title={t.faq.title} desc={t.faq.desc} className="mb-12" />
            <m.div {...reveal} variants={stagger} className="space-y-4">
              {t.faq.items.map((item, i) => {
                const open = openFaq === i;
                return (
                  <m.div key={item.q} variants={fadeInUp} className="overflow-hidden rounded-xl border border-stone-200 bg-white">
                    <h3>
                      <button
                        type="button"
                        id={`faq-q-${i}`}
                        aria-expanded={open}
                        aria-controls={`faq-a-${i}`}
                        onClick={() => setOpenFaq(open ? null : i)}
                        className="flex w-full items-center justify-between px-6 py-5 text-left transition-colors hover:bg-stone-50"
                      >
                        <span className="pr-4 text-lg font-semibold text-stone-900">{item.q}</span>
                        <ChevronDown
                          className={`h-5 w-5 flex-shrink-0 text-brand transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    <div
                      id={`faq-a-${i}`}
                      role="region"
                      aria-labelledby={`faq-q-${i}`}
                      inert={!open}
                      className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                    >
                      <div className="overflow-hidden">
                        <p className="border-t border-stone-100 px-6 pb-5 pt-4 leading-relaxed text-stone-600">{item.a}</p>
                      </div>
                    </div>
                  </m.div>
                );
              })}
            </m.div>
          </div>
        </section>

        {/* ALOQA */}
        <section id="contact" className="relative border-t border-stone-200 bg-white py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <m.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="overflow-hidden rounded-3xl bg-stone-900 shadow-2xl"
            >
              <div className="flex flex-col lg:flex-row">
                <div className="flex flex-col justify-center p-10 text-white lg:w-1/2 lg:p-16">
                  <h2 className="mb-6 text-3xl font-bold lg:text-4xl">{t.contact.title}</h2>
                  <p className="mb-8 text-lg text-stone-300">{t.contact.desc}</p>
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-stone-800">
                        <Phone className="h-5 w-5 text-brand-light" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm text-stone-400">{t.contact.fast}</p>
                        {CONTACT.phones.map((phone) => (
                          <a key={phone} href={`tel:${phone}`} className="block text-lg font-semibold hover:text-brand-light">
                            {formatPhoneDisplay(phone)}
                          </a>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-stone-800">
                        <Mail className="h-5 w-5 text-brand-light" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm text-stone-400">{t.contact.email}</p>
                        <a href={`mailto:${CONTACT.email}`} className="text-lg font-semibold hover:text-brand-light">
                          {CONTACT.email}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-stone-50 p-10 lg:w-1/2 lg:p-16">
                  <LeadForm t={t} lang={lang} showToast={showToast} />
                </div>
              </div>
            </m.div>
          </div>
        </section>
      </main>

      <Footer t={t} lang={lang} />

      <AnimatePresence>
        {modalOpen && (
          <Suspense key="appointment" fallback={null}>
            <AppointmentModal t={t} lang={lang} onClose={closeModal} showToast={showToast} />
          </Suspense>
        )}
      </AnimatePresence>

      <FloatingContacts t={t} />
    </div>
  );
}
