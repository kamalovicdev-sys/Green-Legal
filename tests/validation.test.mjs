import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  firstBookableDate,
  formatPhoneDisplay,
  formatPhoneInput,
  isBookableDate,
  isSlotAvailable,
  isValidName,
  normalizePhone,
  tashkentNow,
} from '../shared/validation.js';

// 2026-11-24 (seshanba) 23:30 UTC = 2026-11-25 (chorshanba) 04:30 Toshkent vaqti
const LATE_NIGHT_UTC = Date.UTC(2026, 10, 24, 23, 30);
// 2026-11-25 (chorshanba) 11:15 Toshkent vaqti
const WED_MORNING = Date.UTC(2026, 10, 25, 6, 15);
// 2026-11-27 (juma) 17:30 Toshkent vaqti
const FRI_EVENING = Date.UTC(2026, 10, 27, 12, 30);

test('tashkentNow UTC emas, Toshkent sanasini qaytaradi', () => {
  assert.deepEqual(tashkentNow(LATE_NIGHT_UTC), { date: '2026-11-25', hour: 4 });
});

test('normalizePhone turli formatlarni +998 ga keltiradi', () => {
  assert.equal(normalizePhone('+998 90 123 45 67'), '+998901234567');
  assert.equal(normalizePhone('998901234567'), '+998901234567');
  assert.equal(normalizePhone('90 123-45-67'), '+998901234567');
  assert.equal(normalizePhone('+7 912 345 67 89'), '+79123456789');
  assert.equal(normalizePhone('+1'), null);
  assert.equal(normalizePhone('+998 90 123'), null);
  assert.equal(normalizePhone(''), null);
});

test('formatPhoneInput yozish paytida guruhlaydi', () => {
  assert.equal(formatPhoneInput('998901234567'), '+998 90 123 45 67');
  assert.equal(formatPhoneInput('+99890'), '+998 90');
  assert.equal(formatPhoneInput('abc'), '');
  assert.equal(formatPhoneDisplay('+998901234567'), '+998 90 123 45 67');
});

test('isValidName', () => {
  assert.equal(isValidName('Ali'), true);
  assert.equal(isValidName('  "Biznes" MChJ  '), true);
  assert.equal(isValidName('A'), false);
  assert.equal(isValidName('12345'), false);
  assert.equal(isValidName('x'.repeat(101)), false);
});

test('dam olish kunlari va o\'tgan kunlar band qilinmaydi', () => {
  assert.equal(isBookableDate('2026-11-28', WED_MORNING), false); // shanba
  assert.equal(isBookableDate('2026-11-29', WED_MORNING), false); // yakshanba
  assert.equal(isBookableDate('2026-11-24', WED_MORNING), false); // kecha
  assert.equal(isBookableDate('2026-11-26', WED_MORNING), true);
  assert.equal(isBookableDate('2027-03-01', WED_MORNING), false); // 60 kundan keyin
  assert.equal(isBookableDate('2026-02-30', WED_MORNING), false); // mavjud bo'lmagan sana
});

test('bugungi o\'tgan soatlar yopiq, Toshkent vaqti bo\'yicha', () => {
  assert.equal(isSlotAvailable('2026-11-25', '11:00', WED_MORNING), false);
  assert.equal(isSlotAvailable('2026-11-25', '12:00', WED_MORNING), true);
  assert.equal(isSlotAvailable('2026-11-26', '10:00', WED_MORNING), true);
  assert.equal(isSlotAvailable('2026-11-26', '13:00', WED_MORNING), false); // ro'yxatda yo'q
});

test('firstBookableDate juma kechqurun keyingi dushanbani beradi', () => {
  assert.equal(firstBookableDate(FRI_EVENING), '2026-11-30');
  assert.equal(firstBookableDate(LATE_NIGHT_UTC), '2026-11-25');
});
