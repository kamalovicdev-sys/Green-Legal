// Cloudflare Turnstile — ko'rinmas bot himoyasi.
// VITE_TURNSTILE_SITE_KEY berilmagan bo'lsa, butunlay o'chiq turadi.
// Skript faqat foydalanuvchi formaga kirganda yuklanadi (sahifa tezligi uchun).
import { useCallback, useEffect, useRef } from 'react';

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
let scriptPromise;

function loadTurnstile() {
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.onload = () => resolve(window.turnstile);
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error('turnstile_load'));
      };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

export function useTurnstile(lang) {
  const containerRef = useRef(null);
  const widgetId = useRef(null);
  const rendering = useRef(false);
  const token = useRef('');
  const waiters = useRef([]);

  const settle = (fn) => {
    waiters.current.forEach((w) => fn(w));
    waiters.current = [];
  };

  const arm = useCallback(() => {
    if (!SITE_KEY || widgetId.current || rendering.current || !containerRef.current) return;
    rendering.current = true;
    loadTurnstile()
      .then((ts) => {
        widgetId.current = ts.render(containerRef.current, {
          sitekey: SITE_KEY,
          language: lang,
          appearance: 'interaction-only',
          callback: (value) => {
            token.current = value;
            settle((w) => w.resolve(value));
          },
          'expired-callback': () => {
            token.current = '';
          },
          'error-callback': () => {
            settle((w) => w.reject(new Error('captcha')));
          },
        });
      })
      .catch(() => settle((w) => w.reject(new Error('captcha'))))
      .finally(() => {
        rendering.current = false;
      });
  }, [lang]);

  const getToken = useCallback(() => {
    if (!SITE_KEY) return Promise.resolve('');
    if (token.current) return Promise.resolve(token.current);
    arm();
    return new Promise((resolve, reject) => {
      const waiter = { resolve, reject };
      waiters.current.push(waiter);
      setTimeout(() => {
        if (waiters.current.includes(waiter)) {
          waiters.current = waiters.current.filter((w) => w !== waiter);
          reject(new Error('captcha'));
        }
      }, 20000);
    });
  }, [arm]);

  // Token bir martalik: har yuborishdan keyin yangilanadi.
  const reset = useCallback(() => {
    token.current = '';
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
  }, []);

  useEffect(() => () => {
    if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
  }, []);

  return { containerRef, arm, getToken, reset, enabled: Boolean(SITE_KEY) };
}
