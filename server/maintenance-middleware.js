// Texnik ishlar (maintenance) rejimi uchun Vercel Routing Middleware.
// Yoqish:   cp server/maintenance-middleware.js middleware.js  → commit va push (deploy).
// O'chirish: middleware.js ni o'chirib, yana commit va push.
// Odatiy holatda bu fayl ishlamaydi, shuning uchun sahifalar tezligiga ta'sir qilmaydi.
//
// Barcha sahifalar 503 status bilan dist/503.html ni ko'rsatadi. /api/lead, rasmlar,
// skriptlar va boshqa fayllar (nomida nuqta bor yo'llar) matcher'ga tushmaydi va odatdagidek ishlaydi.

export const config = {
  matcher: ['/((?!api/|assets/|images/|.*\\..*).*)'],
};

const FALLBACK_HTML = `<!doctype html><html lang="uz"><meta charset="utf-8"><meta name="robots" content="noindex">
<title>Texnik ishlar | Green&amp;Legal</title><p style="font:18px system-ui;text-align:center;margin-top:20vh">
Saytda texnik ishlar olib borilmoqda. Tez orada qaytamiz.<br>Технические работы. Скоро вернемся.</p></html>`;

export default async function middleware(request) {
  let html = FALLBACK_HTML;
  try {
    const res = await fetch(new URL('/503.html', request.url));
    if (res.ok) html = await res.text();
  } catch {
    // statik sahifa olinmasa, zaxira matn ko'rsatiladi
  }
  return new Response(html, {
    status: 503,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Retry-After': '3600',
    },
  });
}
