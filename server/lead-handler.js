// Ariza va uchrashuvlarni qabul qiluvchi server mantig'i.
// Vercel Function (api/lead.js) va lokal Vite serveri shu faylni ishlatadi.
// Telegram tokeni va Google Script manzili faqat shu yerda, environment o'zgaruvchilaridan o'qiladi.
import {
  formatPhoneDisplay,
  isBookableDate,
  isSlotAvailable,
  isValidName,
  normalizeName,
  normalizePhone,
} from '../shared/validation.js';

const MAX_BODY_BYTES = 4096;
const UPSTREAM_TIMEOUT_MS = 8000;
const DEFAULT_ORIGINS = ['https://greenlegal.uz', 'https://www.greenlegal.uz'];
const ATTRIBUTION_KEYS = [
  'gclid', 'gbraid', 'wbraid', 'yclid', 'fbclid',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
  'landing', 'referrer',
];
const LANGS = ['uz', 'ru', 'en'];
const WEEKDAYS_UZ = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];

// Har bir funksiya nusxasi ichidagi oddiy cheklov. Asosiy himoya Turnstile va honeypot.
const RATE_LIMITS = { lead: { max: 5, windowMs: 10 * 60 * 1000 }, visit: { max: 30, windowMs: 10 * 60 * 1000 } };
const hits = new Map();

function rateLimited(key, kind, now = Date.now()) {
  const { max, windowMs } = RATE_LIMITS[kind];
  const id = `${kind}:${key}`;
  const recent = (hits.get(id) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(id, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > max;
}

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function allowedOrigins(env) {
  const list = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  // Vercel tizim o'zgaruvchilari (https:// siz domen): deployment, branch va production manzillari.
  // Preview deploy'dagi formalar ham shu sababli ishlaydi.
  const vercel = [env.VERCEL_URL, env.VERCEL_BRANCH_URL, env.VERCEL_PROJECT_PRODUCTION_URL]
    .filter(Boolean)
    .map((host) => `https://${host}`);
  return new Set([...DEFAULT_ORIGINS, ...list, ...vercel]);
}

function originAllowed(origin, env) {
  if (!origin) return true;
  if (allowedOrigins(env).has(origin)) return true;
  try {
    const { hostname } = new URL(origin);
    // Faqat lokal Vite serveri (vite.config.js) ALLOW_LOCALHOST=1 beradi
    return env.ALLOW_LOCALHOST === '1' && (hostname === 'localhost' || hostname === '127.0.0.1');
  } catch {
    return false;
  }
}

function clean(value, max = 200) {
  return String(value ?? '').replace(/\p{Cc}/gu, ' ').trim().slice(0, max);
}

function pickAttribution(input) {
  const out = {};
  if (!input || typeof input !== 'object') return out;
  for (const key of ATTRIBUTION_KEYS) {
    if (input[key]) out[key] = clean(input[key], key === 'referrer' ? 300 : 200);
  }
  return out;
}

function makeId() {
  return 'GL-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomUUID().slice(0, 4).toUpperCase();
}

async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function verifyTurnstile(token, ip, secret) {
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set('remoteip', ip);
  const res = await fetchWithTimeout('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
  const data = await res.json().catch(() => ({}));
  return data.success === true;
}

function buildTelegramText(lead) {
  const lines = [
    lead.type === 'appointment' ? '📅 Yangi uchrashuv (Green&Legal) 🌿' : '📝 Yangi ariza (Green&Legal) 🌿',
    '',
    `👤 Ism: ${lead.name}`,
    `📞 Telefon: ${formatPhoneDisplay(lead.phone)}`,
  ];
  if (lead.type === 'appointment') {
    const weekday = WEEKDAYS_UZ[new Date(`${lead.date}T00:00:00Z`).getUTCDay()];
    lines.push(`🗓 Sana: ${lead.date.split('-').reverse().join('.')} (${weekday})`, `⏰ Vaqt: ${lead.time}`);
  }
  lines.push('', `🌐 Til: ${lead.lang.toUpperCase()} · Sahifa: ${lead.page || '/'}`);
  const a = lead.attribution;
  const source = [a.utm_source, a.utm_medium].filter(Boolean).join(' / ');
  if (a.gclid || a.gbraid || a.wbraid) lines.push(`📣 Manba: Google Ads${source ? ` (${source})` : ''}`);
  else if (a.yclid) lines.push(`📣 Manba: Yandex Direct${source ? ` (${source})` : ''}`);
  else if (source) lines.push(`📣 Manba: ${source}`);
  else if (a.referrer) lines.push(`📣 Manba: ${a.referrer}`);
  if (a.utm_campaign) lines.push(`🎯 Kampaniya: ${a.utm_campaign}`);
  if (a.utm_term) lines.push(`🔑 Kalit so'z: ${a.utm_term}`);
  if (a.gclid) lines.push(`🔗 gclid: ${a.gclid}`);
  lines.push(`🆔 ${lead.id}`);
  return lines.join('\n');
}

async function sendTelegram(lead, env) {
  const res = await fetchWithTimeout(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: buildTelegramText(lead), disable_web_page_preview: true }),
  });
  if (!res.ok) {
    // Telegram sababini log'ga yozamiz (masalan "Unauthorized", "chat not found"). Token log'ga tushmaydi.
    const data = await res.json().catch(() => ({}));
    throw new Error(`telegram ${res.status} ${data.description || ''}`.trim());
  }
}

async function sendSheet(payload, env) {
  const res = await fetchWithTimeout(env.GOOGLE_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, secret: env.GOOGLE_SCRIPT_SECRET || '' }),
    redirect: 'follow',
  });
  if (!res.ok) throw new Error(`sheet ${res.status}`);
}

// Hosting paneliga nusxalanganda qiymat oxirida bo'sh joy yoki qo'shtirnoq qolib ketishi mumkin.
const ENV_KEYS = ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID', 'GOOGLE_SCRIPT_URL', 'GOOGLE_SCRIPT_SECRET', 'TURNSTILE_SECRET_KEY'];

function cleanEnv(env) {
  const out = { ...env };
  for (const key of ENV_KEYS) {
    if (typeof out[key] === 'string') out[key] = out[key].trim().replace(/^(['"])(.*)\1$/, '$2').trim();
  }
  return out;
}

export async function handleLead(request, { env: rawEnv = {}, ip = '' } = {}) {
  const env = cleanEnv(rawEnv);
  if (request.method !== 'POST') return json(405, { ok: false, error: 'method_not_allowed' });
  if (!originAllowed(request.headers.get('origin'), env)) return json(403, { ok: false, error: 'forbidden' });

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json(413, { ok: false, error: 'too_large' });

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: 'bad_json' });
  }
  if (!body || typeof body !== 'object') return json(400, { ok: false, error: 'bad_json' });

  const type = body.type;
  if (!['lead', 'appointment', 'visit'].includes(type)) return json(400, { ok: false, error: 'bad_type' });

  const lang = LANGS.includes(body.lang) ? body.lang : 'ru';
  const page = clean(body.page, 100);
  const attribution = pickAttribution(body.attribution);
  const rateKey = ip || 'unknown';

  // Tashriflar statistikasi: faqat Google Sheet'ga yoziladi.
  if (type === 'visit') {
    if (rateLimited(rateKey, 'visit') || !env.GOOGLE_SCRIPT_URL) return json(202, { ok: true });
    try {
      await sendSheet({ type: 'visit', lang, page, source: attribution.utm_source || '', createdAt: new Date().toISOString() }, env);
    } catch (err) {
      console.error('visit sheet error', err.message);
    }
    return json(202, { ok: true });
  }

  // Sozlamalar tekshiruvi eng boshida: sozlanmagan server hech qachon arizani "qabul qilgandek" ko'rinmaydi.
  const hasTelegram = Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID);
  const hasSheet = Boolean(env.GOOGLE_SCRIPT_URL);
  if (!hasTelegram && !hasSheet) {
    console.error(
      'lead handler: TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID yoki GOOGLE_SCRIPT_URL sozlanmagan. ' +
        "Vercel'da Settings → Environment Variables bo'limida qiymatlar kerakli muhit (Production/Preview) " +
        "uchun qo'shilganini tekshiring va qayta deploy qiling.",
    );
    return json(500, { ok: false, error: 'not_configured' });
  }

  // Honeypot: odam ko'rmaydigan maydon to'ldirilgan bo'lsa — bot. Javob "muvaffaqiyatli" ko'rinadi.
  if (body.website) return json(200, { ok: true, id: makeId() });

  if (rateLimited(rateKey, 'lead')) return json(429, { ok: false, error: 'rate_limited' });

  if (env.TURNSTILE_SECRET_KEY) {
    let passed = false;
    try {
      passed = await verifyTurnstile(clean(body.turnstileToken, 2048), ip, env.TURNSTILE_SECRET_KEY);
    } catch (err) {
      console.error('turnstile error', err.message);
    }
    if (!passed) return json(400, { ok: false, error: 'captcha' });
  }

  const name = normalizeName(body.name);
  if (!isValidName(name)) return json(400, { ok: false, error: 'invalid_name' });
  const phone = normalizePhone(body.phone);
  if (!phone) return json(400, { ok: false, error: 'invalid_phone' });

  const lead = { id: makeId(), type, name, phone, lang, page, attribution, createdAt: new Date().toISOString() };
  if (type === 'appointment') {
    const date = clean(body.date, 10);
    const time = clean(body.time, 5);
    if (!isBookableDate(date) || !isSlotAvailable(date, time)) return json(400, { ok: false, error: 'invalid_slot' });
    Object.assign(lead, { date, time });
  }

  // Telegram va Sheet bir-biridan mustaqil: biri ishlamasa ham ariza yo'qolmaydi.
  const sheetPayload = {
    type, id: lead.id, name, phone, date: lead.date || '', time: lead.time || '',
    lang, page, createdAt: lead.createdAt, ...attribution,
  };
  const results = await Promise.allSettled([
    hasTelegram ? sendTelegram(lead, env) : Promise.reject(new Error('telegram not configured')),
    hasSheet ? sendSheet(sheetPayload, env) : Promise.reject(new Error('sheet not configured')),
  ]);
  results.forEach((r, i) => {
    if (r.status === 'rejected' && !/not configured/.test(r.reason?.message)) {
      console.error(i === 0 ? 'telegram error' : 'sheet error', r.reason?.message);
    }
  });
  if (!results.some((r) => r.status === 'fulfilled')) return json(502, { ok: false, error: 'delivery_failed' });

  return json(200, { ok: true, id: lead.id });
}
