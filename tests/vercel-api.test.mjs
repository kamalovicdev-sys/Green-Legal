// api/lead.js (Vercel Function) adapteri: env va mijoz IP manzili to'g'ri uzatilishini tekshiradi.
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import api from '../api/lead.js';

const ENV = {
  TELEGRAM_BOT_TOKEN: 'test-token',
  TELEGRAM_CHAT_ID: '-100',
  TURNSTILE_SECRET_KEY: 'turnstile-secret',
};

const realFetch = globalThis.fetch;
const savedEnv = { ...process.env };
let siteverify;

beforeEach(() => {
  Object.assign(process.env, ENV);
  siteverify = [];
  globalThis.fetch = async (url, options) => {
    if (String(url).includes('turnstile')) {
      siteverify.push(new URLSearchParams(options.body));
      return new Response('{"success":true}', { status: 200 });
    }
    return new Response('{"ok":true}', { status: 200 });
  };
});

afterEach(() => {
  globalThis.fetch = realFetch;
  for (const key of Object.keys(process.env)) if (!(key in savedEnv)) delete process.env[key];
  Object.assign(process.env, savedEnv);
});

function request(headers) {
  return new Request('https://greenlegal.uz/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', origin: 'https://greenlegal.uz', ...headers },
    body: JSON.stringify({ type: 'lead', name: 'Ali Valiyev', phone: '+998901234567', turnstileToken: 'tok' }),
  });
}

test('x-real-ip Turnstile tekshiruviga uzatiladi', async () => {
  const res = await api.fetch(request({ 'x-real-ip': '203.0.113.7' }));
  assert.equal(res.status, 200);
  assert.equal(siteverify[0].get('remoteip'), '203.0.113.7');
  assert.equal(siteverify[0].get('secret'), 'turnstile-secret');
});

test('x-real-ip bo\'lmasa x-forwarded-for dagi birinchi manzil olinadi', async () => {
  const res = await api.fetch(request({ 'x-forwarded-for': '198.51.100.4, 10.0.0.1' }));
  assert.equal(res.status, 200);
  assert.equal(siteverify[0].get('remoteip'), '198.51.100.4');
});

test('production\'da ALLOW_LOCALHOST=1 bo\'lsa ham localhost origin rad etiladi', async () => {
  process.env.ALLOW_LOCALHOST = '1';
  const res = await api.fetch(request({ origin: 'http://localhost:5173' }));
  assert.equal(res.status, 403);
});
