// Reklama manbasini (gclid, UTM va h.k.) 90 kun saqlaydi va arizaga qo'shib yuboradi.
// Shu tufayli Telegram'dagi har bir arizada qaysi kampaniyadan kelgani ko'rinadi.
import { readJSON, writeJSON } from './storage.js';

const KEY = 'gl_attribution';
const TTL_MS = 90 * 24 * 60 * 60 * 1000;
const PARAMS = [
  'gclid', 'gbraid', 'wbraid', 'yclid', 'fbclid',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
];

function externalReferrer() {
  try {
    const ref = document.referrer;
    return ref && new URL(ref).host !== location.host ? ref.slice(0, 300) : '';
  } catch {
    return '';
  }
}

export function captureAttribution() {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(location.search);
  const found = {};
  for (const key of PARAMS) {
    const value = params.get(key);
    if (value) found[key] = value.slice(0, 200);
  }
  const referrer = externalReferrer();
  // Yangi reklama bosilishi oldingi manbani almashtiradi (last non-direct click).
  if (Object.keys(found).length) {
    writeJSON(KEY, { ...found, landing: location.pathname, referrer, ts: Date.now() });
  } else if (referrer && !readAttribution()) {
    writeJSON(KEY, { landing: location.pathname, referrer, ts: Date.now() });
  }
}

export function readAttribution() {
  const data = readJSON(KEY);
  if (!data || typeof data.ts !== 'number' || Date.now() - data.ts > TTL_MS) return null;
  const { ts: _ts, ...rest } = data;
  return rest;
}
