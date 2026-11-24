// Har bir sahifa uchun <head> teglari: title, description, canonical, hreflang,
// Open Graph, Twitter va JSON-LD (LegalService + FAQPage).
import { translations } from './i18n.js';
import { BRAND, CONTACT, DEFAULT_LANG, LANGS, SITE_URL, urlFor } from './site.js';

const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
const LOGO = `${SITE_URL}/icon-512.png`;
const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// JSON-LD ichida "</script>" bo'lib qolmasligi uchun
const jsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

const ADDRESS = {
  uz: { streetAddress: "Shota Rustaveli ko'chasi, 150", addressLocality: 'Toshkent' },
  ru: { streetAddress: 'ул. Шота Руставели, 150', addressLocality: 'Ташкент' },
  en: { streetAddress: '150 Shota Rustaveli Street', addressLocality: 'Tashkent' },
};

function organization(lang) {
  const t = translations[lang];
  const services = ['s1', 's2', 's3', 's4', 's5', 's6'].map((k) => ({
    '@type': 'Offer',
    itemOffered: { '@type': 'Service', name: t.services[`${k}Title`], description: t.services[`${k}Desc`] },
  }));
  return {
    '@type': 'LegalService',
    '@id': ORG_ID,
    name: BRAND,
    url: `${SITE_URL}/`,
    logo: LOGO,
    image: OG_IMAGE,
    description: t.meta.description,
    telephone: CONTACT.phones[0],
    email: CONTACT.email,
    address: { '@type': 'PostalAddress', ...ADDRESS[lang], addressCountry: 'UZ' },
    geo: { '@type': 'GeoCoordinates', latitude: CONTACT.geo.lat, longitude: CONTACT.geo.lon },
    hasMap: CONTACT.mapLink,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00',
      },
    ],
    areaServed: { '@type': 'Country', name: 'Uzbekistan' },
    knowsLanguage: ['uz', 'ru', 'en'],
    contactPoint: CONTACT.phones.map((telephone) => ({
      '@type': 'ContactPoint',
      telephone,
      contactType: 'customer service',
      areaServed: 'UZ',
      availableLanguage: ['Uzbek', 'Russian', 'English'],
    })),
    hasOfferCatalog: { '@type': 'OfferCatalog', name: t.services.title, itemListElement: services },
  };
}

function structuredData({ lang, page }) {
  const t = translations[lang];
  const url = urlFor(lang, page);
  const isPrivacy = page === 'privacy';
  const graph = [
    { '@type': 'WebSite', '@id': SITE_ID, url: `${SITE_URL}/`, name: BRAND, inLanguage: LANGS, publisher: { '@id': ORG_ID } },
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: isPrivacy ? t.meta.privacyTitle : t.meta.title,
      description: isPrivacy ? t.meta.privacyDescription : t.meta.description,
      inLanguage: lang,
      isPartOf: { '@id': SITE_ID },
      about: { '@id': ORG_ID },
    },
  ];
  if (!isPrivacy) {
    graph.unshift(organization(lang));
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      inLanguage: lang,
      mainEntity: t.faq.items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function renderHead({ lang, page }) {
  const t = translations[lang];
  const isPrivacy = page === 'privacy';
  const title = isPrivacy ? t.meta.privacyTitle : t.meta.title;
  const description = isPrivacy ? t.meta.privacyDescription : t.meta.description;
  const url = urlFor(lang, page);
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<link rel="canonical" href="${url}" />`,
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${urlFor(l, page)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${urlFor(DEFAULT_LANG, page)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(BRAND)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(BRAND)}" />`,
    `<meta property="og:locale" content="${t.meta.ogLocale}" />`,
    ...LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${translations[l].meta.ogLocale}" />`),
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<script type="application/ld+json">${jsonLd(structuredData({ lang, page }))}</script>`,
  ];
  return tags.join('\n    ');
}

// 404 / 503 sahifalari indekslanmaydi.
export function renderStaticHead(kind) {
  const title = kind === '503' ? 'Texnik ishlar · Технические работы | Green&Legal' : '404 — Sahifa topilmadi · Страница не найдена | Green&Legal';
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(translations.ru.meta.description)}" />`,
    `<meta name="robots" content="noindex, follow" />`,
  ].join('\n    ');
}
