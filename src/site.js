// Sayt bo'yicha umumiy sozlamalar va marshrutlar.
export const SITE_URL = 'https://greenlegal.uz';
export const LANGS = ['ru', 'uz', 'en'];
export const DEFAULT_LANG = 'ru';
export const BRAND = 'Green&Legal';

export const CONTACT = {
  phones: ['+998956760163', '+998911620063'],
  email: 'info@greenlegal.uz',
  whatsapp: 'https://wa.me/998956760163',
  telegram: 'https://t.me/+998956760163',
  geo: { lat: 41.25987, lon: 69.223962 },
  mapEmbed: 'https://yandex.uz/map-widget/v1/?ll=69.223962%2C41.259870&mode=search&oid=84204908030&ol=biz&z=15.02',
  mapLink: 'https://yandex.uz/maps/org/84204908030/',
};

// Sahifa manzillari: rus tili — "/", qolganlari "/uz/", "/en/".
export function pathFor(lang, page = 'home') {
  const base = lang === DEFAULT_LANG ? '/' : `/${lang}/`;
  return page === 'privacy' ? `${base}privacy/` : base;
}

export function urlFor(lang, page = 'home') {
  return SITE_URL + pathFor(lang, page);
}

export function parsePath(pathname) {
  const match = pathname.match(/^\/(uz|en)(?:\/|$)/);
  const lang = match ? match[1] : DEFAULT_LANG;
  const rest = (match ? pathname.slice(match[0].length) : pathname.slice(1)).replace(/index\.html$/, '');
  let page = 'notfound';
  if (rest === '') page = 'home';
  else if (/^privacy\/?$/.test(rest)) page = 'privacy';
  return { lang, page };
}

// Prerender qilinadigan sahifalar
export const ROUTES = LANGS.flatMap((lang) => [
  { lang, page: 'home', path: pathFor(lang, 'home') },
  { lang, page: 'privacy', path: pathFor(lang, 'privacy') },
]);
