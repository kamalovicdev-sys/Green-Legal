// Brauzer va server (Netlify Function) uchun umumiy tekshiruv funksiyalari.
// Bu fayl JSX'siz, toza ESM bo'lishi shart.

export const NAME_MIN = 2;
export const NAME_MAX = 100;
export const APPOINTMENT_SLOTS = ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
export const BOOKING_WINDOW_DAYS = 60;

// Toshkent UTC+5, yozgi vaqt yo'q.
const TASHKENT_OFFSET_MS = 5 * 60 * 60 * 1000;

// --- Ism ---
export function normalizeName(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

export function isValidName(value) {
  const name = normalizeName(value);
  return name.length >= NAME_MIN && name.length <= NAME_MAX && /\p{L}/u.test(name);
}

// --- Telefon ---
// Yozish paytidagi ko'rinish: "+998 90 123 45 67" yoki xalqaro "+<raqamlar>".
export function formatPhoneInput(value) {
  const raw = String(value ?? '');
  const digits = raw.replace(/\D/g, '').slice(0, 15);
  if (!digits) return raw.trim().startsWith('+') ? '+' : '';
  if (digits.startsWith('998')) {
    const rest = digits.slice(3, 12);
    const parts = [rest.slice(0, 2), rest.slice(2, 5), rest.slice(5, 7), rest.slice(7, 9)].filter(Boolean);
    return ['+998', ...parts].join(' ');
  }
  return '+' + digits;
}

// E.164 ko'rinishiga keltiradi ("+998901234567") yoki noto'g'ri bo'lsa null qaytaradi.
// 9 xonali raqam (masalan "90 123 45 67") O'zbekiston raqami deb qabul qilinadi.
export function normalizePhone(value) {
  let digits = String(value ?? '').replace(/\D/g, '');
  if (digits.length === 9) digits = '998' + digits;
  if (digits.startsWith('998')) return digits.length === 12 ? '+' + digits : null;
  if (digits.length < 10 || digits.length > 15 || digits.startsWith('0')) return null;
  return '+' + digits;
}

export function formatPhoneDisplay(e164) {
  if (/^\+998\d{9}$/.test(e164)) {
    const d = e164.slice(4);
    return `+998 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 7)} ${d.slice(7)}`;
  }
  return e164;
}

// --- Sana va vaqt (Toshkent vaqti bo'yicha) ---
export function tashkentNow(now = Date.now()) {
  const d = new Date(now + TASHKENT_OFFSET_MS);
  return { date: d.toISOString().slice(0, 10), hour: d.getUTCHours() };
}

export function parseISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return null;
  const d = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value ? null : d;
}

export function addDays(dateStr, days) {
  const d = parseISODate(dateStr);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isWeekend(dateStr) {
  const day = parseISODate(dateStr)?.getUTCDay();
  return day === 0 || day === 6;
}

export function slotHour(slot) {
  return Number.parseInt(String(slot).split(':')[0], 10);
}

export function isSlotAvailable(dateStr, slot, now = Date.now()) {
  if (!APPOINTMENT_SLOTS.includes(slot)) return false;
  const { date: today, hour } = tashkentNow(now);
  if (dateStr !== today) return true;
  return slotHour(slot) > hour;
}

export function isBookableDate(dateStr, now = Date.now()) {
  if (!parseISODate(dateStr) || isWeekend(dateStr)) return false;
  const { date: today } = tashkentNow(now);
  if (dateStr < today || dateStr > addDays(today, BOOKING_WINDOW_DAYS)) return false;
  return APPOINTMENT_SLOTS.some((slot) => isSlotAvailable(dateStr, slot, now));
}

// Bugun bo'sh vaqt qolmagan bo'lsa, keyingi ish kunini qaytaradi.
export function firstBookableDate(now = Date.now()) {
  let date = tashkentNow(now).date;
  for (let i = 0; i <= BOOKING_WINDOW_DAYS; i += 1) {
    if (isBookableDate(date, now)) return date;
    date = addDays(date, 1);
  }
  return null;
}
