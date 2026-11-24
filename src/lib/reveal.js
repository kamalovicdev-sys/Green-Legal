// Bloklarni ekranga kirganda silliq ko'rsatish (framer-motion o'rniga, ~76 KB JS tejaydi).
// Server HTML'ida hamma narsa ko'rinadi. Faqat hydration'dan keyin, hali ekranga
// kirmagan [data-reveal] bloklar yashiriladi va scroll paytida paydo bo'ladi.
import { useEffect } from 'react';

export function useScrollReveal() {
  useEffect(() => {
    const items = [...document.querySelectorAll('[data-reveal]:not([data-shown])')];
    if (!items.length || !('IntersectionObserver' in window)) return undefined;
    const show = (el) => el.setAttribute('data-shown', '');
    const limit = window.innerHeight;
    // Hozir ko'rinib turgan bloklar animatsiyasiz qoladi — "miltillash" bo'lmasin.
    items.forEach((el) => {
      if (el.getBoundingClientRect().top < limit) show(el);
    });
    document.documentElement.classList.add('reveal-ready');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            show(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -60px 0px' },
    );
    items.filter((el) => !el.hasAttribute('data-shown')).forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

// Ro'yxat elementlari ketma-ket paydo bo'lishi uchun
export const revealProps = (index = 0) => ({ 'data-reveal': '', style: { '--i': index } });
