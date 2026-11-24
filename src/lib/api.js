import { readAttribution } from './attribution.js';

export class LeadError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

// Ariza yoki uchrashuvni serverga (/api/lead) yuboradi. Telegram tokeni brauzerda yo'q.
export async function submitLead(payload) {
  let res;
  try {
    res = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, page: location.pathname, attribution: readAttribution() || {} }),
    });
  } catch {
    throw new LeadError('network');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new LeadError(data.error || `http_${res.status}`);
  return data;
}

// Server xato kodini foydalanuvchiga ko'rsatiladigan matnga aylantiradi.
export function errorMessage(code, t) {
  switch (code) {
    case 'invalid_name': return t.form.nameError;
    case 'invalid_phone': return t.form.phoneError;
    case 'invalid_slot': return t.appointment.noSlots;
    case 'captcha': return t.form.captchaError;
    case 'rate_limited': return t.form.rateLimited;
    default: return t.toast.error;
  }
}
