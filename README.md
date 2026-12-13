# 🌿 Green&Legal — yuridik firma sayti

[greenlegal.uz](https://greenlegal.uz) — biznes uchun yuridik xizmatlar ko'rsatuvchi Green&Legal kompaniyasining landing sayti. Uch tilda ishlaydi (o'zbek, rus, ingliz). Ariza va uchrashuv so'rovlari server orqali Telegram guruhiga va Google Sheet'ga tushadi.

![Bosh sahifa](docs/screenshots/image.png)

## Asosiy imkoniyatlar

- **Uch til, alohida URL'lar:** `/` (rus), `/uz/`, `/en/`. Har biri uchun `hreflang`, `canonical`, Open Graph va JSON-LD (`LegalService`, `FAQPage`) bor.
- **Prerender:** build vaqtida har bir sahifa to'liq HTML'ga aylantiriladi, keyin React uni "jonlantiradi". Qidiruv tizimlari va ijtimoiy tarmoqlar JS'siz ham matnni ko'radi.
- **Xavfsiz arizalar:** Telegram tokeni brauzerda yo'q. Formalar `/api/lead` Vercel Function'ga yuboriladi. U ma'lumotni tekshiradi, spamni to'xtatadi (honeypot, Cloudflare Turnstile, rate-limit) va arizani Telegram hamda Google Sheet'ga bir-biridan mustaqil yuboradi.
- **Google Ads uchun tayyor:** konversiyalar faqat haqiqiy harakatda yuboriladi (ariza, uchrashuv, qo'ng'iroq, messenjer). `gclid` va UTM 90 kun saqlanib, har bir arizaga qo'shiladi. Enhanced Conversions qo'llab-quvvatlanadi.
- **Tezlik:** WebP rasmlar va `srcset`, analitika skriptlari kechiktirib yuklanadi, xarita faqat bosilganda yuklanadi.
- **Accessibility:** WCAG kontrasti, label'lar, klaviatura bilan boshqarish, modal'da fokus nazorati, `prefers-reduced-motion`.

## Texnologiyalar

React 19 + Vite 7, Tailwind CSS 4, Lucide ikonkalari, Vercel (hosting va Functions), Node.js 22.

## Lokal ishga tushirish

```bash
npm ci
cp .env.example .env.local   # Telegram token va boshqa sozlamalarni yozing
npm run dev                  # http://localhost:5173 — /api/lead ham lokal ishlaydi
```

| Buyruq | Vazifasi |
|---|---|
| `npm run dev` | Ishlab chiqish serveri |
| `npm run build` | Production build + prerender (`dist/`) |
| `npm run preview` | Build natijasini lokal ko'rish (xavfsizlik headerlari bilan) |
| `npm run lint` | ESLint |
| `npm test` | Validatsiya va server mantig'i testlari |
| `npm run images` | `design/originals/` dagi rasmlardan optimallashtirilgan versiyalarni qayta yaratish |

## Sozlamalar (environment variables)

To'liq ro'yxat `.env.example` faylida. Vercel'da: **Project → Settings → Environment Variables**.

| O'zgaruvchi | Qayerda ishlatiladi | Izoh |
|---|---|---|
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | server | @BotFather tokeni va guruh ID'si |
| `GOOGLE_SCRIPT_URL`, `GOOGLE_SCRIPT_SECRET` | server | `docs/google-apps-script.gs` ga qarang |
| `TURNSTILE_SECRET_KEY` / `VITE_TURNSTILE_SITE_KEY` | server / brauzer | Cloudflare Turnstile (ixtiyoriy, tavsiya qilinadi) |
| `VITE_GADS_LABEL_LEAD`, `..._APPOINTMENT`, `..._CALL`, `..._MESSENGER` | brauzer | Google Ads konversiya label'lari |
| `ALLOWED_ORIGINS` | server | Qo'shimcha ruxsat etilgan domenlar |

> `VITE_` bilan boshlanadigan qiymatlar brauzer kodiga qo'shiladi, ularga hech qachon maxfiy kalit yozmang.

> O'zgaruvchini qo'shgan yoki o'zgartirgandan keyin qayta deploy qiling: `VITE_` qiymatlari build vaqtida, server qiymatlari deploy vaqtida o'qiladi.

## Vercel'ga deploy

Sozlamalar `vercel.json` da: build buyrug'i, `dist` papkasi, xavfsizlik va kesh headerlari, `/uz` → `/uz/` redirectlari, funksiya regioni (`fra1`, Frankfurt). `api/lead.js` avtomatik ravishda `/api/lead` funksiyasiga aylanadi, `dist/404.html` topilmagan sahifalar uchun ishlatiladi.

1. Vercel → **Add New → Project** → GitHub'dagi `Green-Legal` repozitoriyasini import qiling. Framework (Vite) va build sozlamalari `vercel.json` dan olinadi, ularni o'zgartirish shart emas.
2. **Settings → Environment Variables** ga `.env.example` dagi qiymatlarni Production va Preview uchun qo'shing.
3. Deploy qiling va preview manzilida formani sinab ko'ring (ariza Telegram va Sheet'ga tushishi kerak).
4. **Settings → Domains** ga `greenlegal.uz` va `www.greenlegal.uz` ni qo'shing, DNS yozuvlarini Vercel ko'rsatganidek o'zgartiring.

Preview deploy'larda formalar ham ishlaydi: server `VERCEL_URL` va `VERCEL_BRANCH_URL` manzillaridan kelgan so'rovlarni qabul qiladi.

## Google Ads sozlash

1. Google Ads → **Goals → Conversions** bo'limida 4 ta action yarating: ariza, uchrashuv, qo'ng'iroq, messenjer. Har birining `send_to` qiymatidagi `/` dan keyingi label'ni tegishli `VITE_GADS_LABEL_*` ga yozing.
2. Muqobil yo'l: GA4 hodisalarini (`generate_lead`, `appointment_request`, `click_to_call`, `click_messenger`) key event qilib, Google Ads'ga import qiling.
3. Eski "Page view" konversiyasini **Secondary** qiling yoki o'chiring.
4. Enhanced Conversions for Leads'ni yoqing (telefon raqami gtag tomonidan xeshlanib yuboriladi).
5. Reklama manzillari tilga mos bo'lsin: o'zbekcha reklama → `https://greenlegal.uz/uz/`.

## Texnik ishlar (maintenance) rejimi

```bash
cp server/maintenance-middleware.js middleware.js   # yoqish, keyin commit va push
git rm middleware.js                                 # o'chirish, keyin commit va push
```

Rejim yoqilganda barcha sahifalar 503 status bilan texnik ishlar sahifasini ko'rsatadi, `/api/lead` va statik fayllar ishlashda davom etadi. Odatiy holatda middleware yo'q, shuning uchun sahifalar tezligiga ta'sir qilmaydi.

## Loyiha tuzilishi

```
src/            React ilova (sahifalar, komponentlar, i18n, SEO)
shared/         Brauzer va server uchun umumiy validatsiya
server/         /api/lead mantig'i, texnik ishlar middleware'i
api/            Vercel Function (/api/lead)
scripts/        prerender va rasm optimallashtirish
public/         Statik fayllar
vercel.json     Vercel sozlamalari: headerlar (CSP), redirectlar, region
design/originals/  Asl rasmlar (saytga chiqmaydi)
docs/           Apps Script namunasi va skrinshotlar
tests/          node:test testlari
```
