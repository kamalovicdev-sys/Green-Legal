// Google Analytics 4, Google Ads, Yandex Metrika, Vercel Web Analytics va Speed Insights.
// - gtag.js faqat BIR marta yuklanadi va ikkala ID (GA4 + Ads) shu orqali sozlanadi.
// - "Page view" konversiyasi YO'Q: konversiya faqat haqiqiy harakatda yuboriladi.
// - Uchinchi tomon skriptlari birinchi harakatda (scroll, bosish) yoki sahifa yuklangandan
//   3.5 soniya o'tib yuklanadi — sahifa tezligiga ta'sir qilmasligi uchun.
//   Bungacha yuborilgan hodisalar dataLayer navbatida kutib turadi va yo'qolmaydi.
import { inject as injectVercelAnalytics } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { readJSON, writeJSON } from './storage.js';
import { readAttribution } from './attribution.js';

export const GA4_ID = 'G-J35YG8TYDP';
export const ADS_ID = 'AW-17964557658';
export const YM_ID = 107244744;

// Google Ads → Goals → Conversions bo'limida yaratilgan konversiya label'lari (.env orqali).
const ADS_LABELS = {
  lead: import.meta.env.VITE_GADS_LABEL_LEAD,
  appointment: import.meta.env.VITE_GADS_LABEL_APPOINTMENT,
  call: import.meta.env.VITE_GADS_LABEL_CALL,
  messenger: import.meta.env.VITE_GADS_LABEL_MESSENGER,
};

// GA4 hodisalari (Google Ads'ga "key event" sifatida import qilish ham mumkin)
const GA4_EVENTS = {
  lead: 'generate_lead',
  appointment: 'appointment_request',
  call: 'click_to_call',
  messenger: 'click_messenger',
};

let initialized = false;

function gtag() {
  window.dataLayer = window.dataLayer || [];
  // gtag argumentlar obyektini kutadi, massiv emas.
  window.dataLayer.push(arguments);
}

function ym(...args) {
  if (!window.ym) {
    window.ym = function ymStub() {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
    window.ym.l = Date.now();
  }
  window.ym(...args);
}

function loadScript(src) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function scheduleThirdParty() {
  const events = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
  let done = false;
  const load = () => {
    if (done) return;
    done = true;
    events.forEach((e) => window.removeEventListener(e, load));
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`);
    loadScript(`https://mc.yandex.ru/metrika/tag.js?id=${YM_ID}`);
    trackVisit();
  };
  events.forEach((e) => window.addEventListener(e, load, { once: true, passive: true }));
  const later = () => setTimeout(load, 3500);
  if (document.readyState === 'complete') later();
  else window.addEventListener('load', later, { once: true });
}

// Google Sheet'dagi tashriflar statistikasi (sessiyada bir marta, server orqali)
function trackVisit() {
  if (readJSON('gl_visit', 'sessionStorage')) return;
  writeJSON('gl_visit', 1, 'sessionStorage');
  const attribution = readAttribution() || {};
  fetch('/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'visit', lang: document.documentElement.lang, page: location.pathname, attribution }),
    keepalive: true,
  }).catch(() => {});
}

// tel:, WhatsApp va Telegram havolalari bosilishini kuzatish
function trackContactClicks() {
  document.addEventListener('click', (e) => {
    const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (href.startsWith('tel:')) trackConversion('call');
    else if (/^https:\/\/(wa\.me|t\.me)\//.test(href)) trackConversion('messenger');
  });
}

export function initAnalytics() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  // Vercel Web Analytics va Speed Insights: skriptlar o'z domenimizdan (/_vercel/...) yuklanadi,
  // shuning uchun CSP'ga o'zgartirish kerak emas. Lokal ishlab chiqishda faqat konsolga yozadi.
  injectVercelAnalytics({ mode: import.meta.env.DEV ? 'development' : 'production' });
  injectSpeedInsights();
  window.gtag = window.gtag || gtag;
  gtag('js', new Date());
  gtag('config', GA4_ID);
  gtag('config', ADS_ID, { allow_enhanced_conversions: true });
  ym(YM_ID, 'init', {
    ssr: true,
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: false,
    ecommerce: 'dataLayer',
    referrer: document.referrer,
    url: location.href,
  });
  trackContactClicks();
  scheduleThirdParty();
}

// kind: 'lead' | 'appointment' | 'call' | 'messenger'
export function trackConversion(kind, { transactionId, phone } = {}) {
  if (typeof window === 'undefined') return;
  // Enhanced Conversions: telefon raqami gtag tomonidan SHA-256 bilan xeshlanib yuboriladi.
  if (phone) gtag('set', 'user_data', { phone_number: phone });
  const params = transactionId ? { transaction_id: transactionId } : {};
  gtag('event', GA4_EVENTS[kind], params);
  if (ADS_LABELS[kind]) gtag('event', 'conversion', { send_to: `${ADS_ID}/${ADS_LABELS[kind]}`, ...params });
  ym(YM_ID, 'reachGoal', GA4_EVENTS[kind]);
}
