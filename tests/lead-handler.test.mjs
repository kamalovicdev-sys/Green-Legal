import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { handleLead } from '../server/lead-handler.js';

const ENV = {
  TELEGRAM_BOT_TOKEN: 'test-token',
  TELEGRAM_CHAT_ID: '-100',
  GOOGLE_SCRIPT_URL: 'https://script.example/exec',
  GOOGLE_SCRIPT_SECRET: 's3cret',
  NODE_ENV: 'production',
};

let calls;
const realFetch = globalThis.fetch;
let ipCounter = 0;

beforeEach(() => {
  calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url: String(url), body: options?.body ? JSON.parse(options.body) : null });
    return new Response('{"ok":true}', { status: 200 });
  };
});

afterEach(() => {
  globalThis.fetch = realFetch;
});

function post(body, { origin = 'https://greenlegal.uz', env = ENV } = {}) {
  ipCounter += 1;
  const req = new Request('https://greenlegal.uz/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', origin },
    body: JSON.stringify(body),
  });
  return handleLead(req, { env, ip: `10.0.0.${ipCounter}` });
}

test('to\'g\'ri ariza Telegram va Sheet\'ga yuboriladi, token javobda yo\'q', async () => {
  const res = await post({
    type: 'lead', name: 'Ali Valiyev', phone: '90 123 45 67', lang: 'uz', page: '/uz/',
    attribution: { gclid: 'abc', utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'brand' },
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.match(data.id, /^GL-/);
  assert.equal(calls.length, 2);
  const tg = calls.find((c) => c.url.includes('api.telegram.org'));
  assert.match(tg.body.text, /\+998 90 123 45 67/);
  assert.match(tg.body.text, /Google Ads/);
  assert.match(tg.body.text, /gclid: abc/);
  const sheet = calls.find((c) => c.url.includes('script.example'));
  assert.equal(sheet.body.secret, 's3cret');
  assert.equal(sheet.body.phone, '+998901234567');
  assert.equal(JSON.stringify(data).includes('test-token'), false);
});

test('begona domendan kelgan so\'rov rad etiladi', async () => {
  const res = await post({ type: 'lead', name: 'Ali', phone: '+998901234567' }, { origin: 'https://evil.example' });
  assert.equal(res.status, 403);
  assert.equal(calls.length, 0);
});

test('noto\'g\'ri telefon va ism rad etiladi', async () => {
  assert.equal((await post({ type: 'lead', name: 'Ali', phone: '+1' })).status, 400);
  assert.equal((await post({ type: 'lead', name: '1', phone: '+998901234567' })).status, 400);
  assert.equal(calls.length, 0);
});

test('honeypot to\'ldirilgan bo\'lsa hech narsa yuborilmaydi', async () => {
  const res = await post({ type: 'lead', name: 'Bot', phone: '+998901234567', website: 'spam.com' });
  assert.equal(res.status, 200);
  assert.equal(calls.length, 0);
});

test('dam olish kunidagi uchrashuv rad etiladi', async () => {
  const res = await post({ type: 'appointment', name: 'Ali', phone: '+998901234567', date: '2030-01-05', time: '10:00' });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error, 'invalid_slot');
});

test('Telegram ishlamasa ham Sheet orqali ariza saqlanadi', async () => {
  globalThis.fetch = async (url, options) => {
    calls.push({ url: String(url), body: options?.body ? JSON.parse(options.body) : null });
    return new Response('{}', { status: String(url).includes('telegram') ? 500 : 200 });
  };
  const res = await post({ type: 'lead', name: 'Ali', phone: '+998901234567' });
  assert.equal(res.status, 200);
});

test('Turnstile yoqilgan bo\'lsa tokensiz so\'rov rad etiladi', async () => {
  const res = await post({ type: 'lead', name: 'Ali', phone: '+998901234567' }, { env: { ...ENV, TURNSTILE_SECRET_KEY: 'x' } });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error, 'captcha');
});

test('sozlanmagan server 500 qaytaradi', async () => {
  const res = await post({ type: 'lead', name: 'Ali', phone: '+998901234567' }, { env: { NODE_ENV: 'production' } });
  assert.equal(res.status, 500);
});

test('env qiymatlaridagi bo\'sh joy va qo\'shtirnoq olib tashlanadi', async () => {
  const env = { ...ENV, TELEGRAM_BOT_TOKEN: '  "test-token"\n', TELEGRAM_CHAT_ID: " '-100' " };
  const res = await post({ type: 'lead', name: 'Ali', phone: '+998901234567' }, { env });
  assert.equal(res.status, 200);
  const tg = calls.find((c) => c.url.includes('api.telegram.org'));
  assert.equal(tg.url, 'https://api.telegram.org/bottest-token/sendMessage');
  assert.equal(tg.body.chat_id, '-100');
});

test('sozlanmagan server validatsiyadan oldin not_configured qaytaradi (xavfsiz tekshiruv)', async () => {
  const res = await post({ type: 'lead', name: '1', phone: 'x' }, { env: {} });
  assert.equal(res.status, 500);
  assert.equal((await res.json()).error, 'not_configured');
  assert.equal(calls.length, 0);
});

test('Vercel preview manzillaridan kelgan so\'rov qabul qilinadi, begona vercel.app rad etiladi', async () => {
  const env = { ...ENV, VERCEL_URL: 'green-legal-abc123.vercel.app', VERCEL_BRANCH_URL: 'green-legal-git-dev.vercel.app' };
  for (const origin of ['https://green-legal-abc123.vercel.app', 'https://green-legal-git-dev.vercel.app']) {
    const res = await post({ type: 'lead', name: 'Ali', phone: '+998901234567' }, { origin, env });
    assert.equal(res.status, 200, origin);
  }
  const res = await post({ type: 'lead', name: 'Ali', phone: '+998901234567' }, { origin: 'https://evil.vercel.app', env });
  assert.equal(res.status, 403);
});
