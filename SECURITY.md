# Xavfsizlik siyosati

## Qo'llab-quvvatlanadigan versiya

Faqat `main` branch'idagi va greenlegal.uz'da ishlayotgan joriy versiya yangilanadi.

## Zaiflik haqida xabar berish

Zaiflik topsangiz, uni ochiq issue sifatida e'lon qilmang. Iltimos, **info@greenlegal.uz** manziliga yozing va quyidagilarni qo'shing:

- zaiflik tavsifi va u qaysi sahifa yoki endpoint'ga tegishli ekani;
- qayta hosil qilish qadamlari;
- mumkin bo'lgan ta'sir.

3 ish kuni ichida javob beramiz va tuzatish rejasini bildiramiz.

## Loyihadagi qoidalar

- Maxfiy kalitlar (Telegram tokeni, Google Script kaliti, Turnstile secret) faqat Netlify environment variables'da saqlanadi. Ular kodga, `VITE_` o'zgaruvchilariga yoki git'ga yozilmaydi.
- Kalit tasodifan oshkor bo'lsa, darhol bekor qilinadi (Telegram: @BotFather → Revoke) va yangisi bilan almashtiriladi. Git tarixidan o'chirishning o'zi yetarli emas.
- Barcha ariza so'rovlari serverda qayta tekshiriladi. Brauzerdagi tekshiruv faqat qulaylik uchun.
- Xavfsizlik headerlari (CSP, X-Frame-Options va boshqalar) `public/_headers` faylida.
