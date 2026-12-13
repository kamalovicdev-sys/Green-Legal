// Vercel Function: POST /api/lead. Asosiy mantiq server/lead-handler.js da,
// lokal Vite serveri (vite.config.js) ham aynan shu faylni ishlatadi.
import { handleLead } from '../server/lead-handler.js';

// Vercel x-real-ip va x-forwarded-for headerlarini o'zi yozadi (mijoz soxtalashtira olmaydi).
function clientIp(request) {
  return request.headers.get('x-real-ip') || (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
}

export default {
  fetch(request) {
    // ALLOW_LOCALHOST faqat lokal serverda: production'da localhost origin hech qachon ruxsat etilmaydi.
    return handleLead(request, { env: { ...process.env, ALLOW_LOCALHOST: '' }, ip: clientIp(request) });
  },
};
