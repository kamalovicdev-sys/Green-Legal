import { useEffect, useRef, useState } from 'react';
import { isValidName, normalizeName, normalizePhone } from '../../shared/validation.js';
import { errorMessage, LeadError, submitLead } from '../lib/api.js';
import { trackConversion } from '../lib/analytics.js';
import { useTurnstile } from '../lib/turnstile.js';

// Ariza va uchrashuv formalari uchun umumiy holat, tekshiruv va yuborish mantig'i.
// type: 'lead' | 'appointment'
export function useLeadForm({ t, lang, type, showToast, validateExtra, extraPayload, onSuccess }) {
  const [values, setValues] = useState({ name: '', phone: '' });
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const turnstile = useTurnstile(lang);
  const formRef = useRef(null);
  const idleTimer = useRef(null);

  useEffect(() => () => clearTimeout(idleTimer.current), []);

  const setField = (key) => (value) => {
    setValues((s) => ({ ...s, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const focusFirstError = () =>
    requestAnimationFrame(() =>
      formRef.current
        ?.querySelector('[data-invalid="true"] button:not([disabled]), [aria-invalid="true"]')
        ?.focus(),
    );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'loading') return;

    const phone = normalizePhone(values.phone);
    const next = { ...(validateExtra?.() || {}) };
    if (!isValidName(values.name)) next.name = t.form.nameError;
    if (!phone) next.phone = t.form.phoneError;
    setErrors(next);
    if (Object.values(next).some(Boolean)) {
      focusFirstError();
      return;
    }

    setStatus('loading');
    try {
      const turnstileToken = await turnstile.getToken().catch(() => {
        throw new LeadError('captcha');
      });
      const res = await submitLead({
        type,
        lang,
        name: normalizeName(values.name),
        phone,
        website: honeypot,
        turnstileToken,
        ...(extraPayload?.() || {}),
      });
      // Konversiya faqat server arizani qabul qilgandan keyin yuboriladi.
      trackConversion(type, { transactionId: res.id, phone });
      setStatus('success');
      showToast(t.toast.success, 'success');
      setValues({ name: '', phone: '' });
      onSuccess?.();
    } catch (err) {
      const message = errorMessage(err.code, t);
      if (err.code === 'invalid_name') setErrors({ name: message });
      if (err.code === 'invalid_phone') setErrors({ phone: message });
      setStatus('error');
      showToast(message, 'error');
    } finally {
      turnstile.reset();
      clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => setStatus('idle'), 3000);
    }
  };

  return {
    values,
    setField,
    honeypot,
    setHoneypot,
    errors,
    setErrors,
    status,
    handleSubmit,
    formRef,
    captchaRef: turnstile.containerRef,
    armCaptcha: turnstile.arm,
  };
}

export function submitButtonClass(status) {
  const color =
    status === 'success' ? 'bg-green-700' : status === 'error' ? 'bg-red-700' : 'bg-brand hover:bg-brand-dark';
  return `mt-2 flex w-full items-center justify-center rounded-lg py-4 font-bold text-white shadow-lg transition disabled:cursor-wait ${color}`;
}
