import { useEffect, useId, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { CalendarDays, Clock, X } from 'lucide-react';
import DatePicker from './DatePicker.jsx';
import { Consent, Honeypot, NameField, PhoneField } from './FormFields.jsx';
import { submitButtonClass, useLeadForm } from './useLeadForm.js';
import { firstBookableDate, isBookableDate, isSlotAvailable } from '../../shared/validation.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])';

export default function AppointmentModal({ t, lang, onClose, showToast }) {
  const titleId = useId();
  const dateLabelId = useId();
  const timeLabelId = useId();
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const [date, setDate] = useState(() => firstBookableDate() || '');
  const [time, setTime] = useState('');

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const { values, setField, honeypot, setHoneypot, errors, setErrors, status, handleSubmit, formRef, captchaRef, armCaptcha } = useLeadForm({
    t,
    lang,
    type: 'appointment',
    showToast,
    validateExtra: () =>
      !date || !time || !isBookableDate(date) || !isSlotAvailable(date, time) ? { time: t.appointment.timeError } : {},
    extraPayload: () => ({ date, time }),
    onSuccess: () => setTimeout(() => onCloseRef.current(), 1500),
  });

  // Fokusni modal ichida ushlab turish, Esc bilan yopish, sahifa scroll'ini to'xtatish
  useEffect(() => {
    const previous = document.activeElement;
    const node = dialogRef.current;
    node?.querySelector(FOCUSABLE)?.focus();
    const onKey = (e) => {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !node) return;
      const items = [...node.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);

  const slots = t.appointment.slots.map((slot) => ({ slot, available: Boolean(date) && isSlotAvailable(date, slot) }));
  const noSlots = Boolean(date) && !slots.some((s) => s.available);
  const label =
    { loading: t.contact.sending, success: t.appointment.success, error: t.contact.error }[status] || t.appointment.btn;

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-sm sm:p-6"
      onClick={() => onCloseRef.current()}
    >
      <m.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onCloseRef.current()}
          aria-label={t.ui.close}
          className="absolute right-4 top-4 z-50 rounded-full bg-white/80 p-2 text-stone-900 backdrop-blur-md transition-colors hover:bg-stone-200 lg:bg-white/20 lg:text-white lg:hover:text-stone-900"
        >
          <X className="h-6 w-6" aria-hidden="true" />
        </button>

        <div className="relative z-10 grid max-h-[90vh] grid-cols-1 overflow-y-auto lg:grid-cols-2">
          <div className="relative flex flex-col justify-center bg-brand p-8 text-white sm:p-10 lg:p-14">
            <h2 id={titleId} className="mb-4 text-3xl font-bold lg:text-4xl">
              {t.appointment.title}
            </h2>
            <p className="mb-8 text-lg text-white">{t.appointment.desc}</p>
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl bg-brand-dark p-4">
                <CalendarDays className="h-6 w-6" aria-hidden="true" />
                <p className="font-medium">{t.appointment.days}</p>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-brand-dark p-4">
                <Clock className="h-6 w-6" aria-hidden="true" />
                <p className="font-medium">09:00 - 18:00</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 sm:p-10 lg:p-14">
            <form ref={formRef} noValidate onSubmit={handleSubmit} onFocus={armCaptcha} className="relative space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <span id={dateLabelId} className="mb-2 block text-sm font-semibold text-stone-700">
                    {t.appointment.dateLabel}
                  </span>
                  <DatePicker
                    id="appt-date"
                    labelId={dateLabelId}
                    value={date}
                    t={t}
                    onChange={(next) => {
                      setDate(next);
                      setTime('');
                      setErrors((e) => ({ ...e, time: undefined }));
                    }}
                  />
                </div>
                <div>
                  <span id={timeLabelId} className="mb-2 block text-sm font-semibold text-stone-700">
                    {t.appointment.timeLabel}
                  </span>
                  <div
                    role="group"
                    aria-labelledby={timeLabelId}
                    aria-describedby={errors.time ? 'appt-time-error' : undefined}
                    data-invalid={errors.time ? 'true' : undefined}
                    className="grid grid-cols-3 gap-2"
                  >
                    {slots.map(({ slot, available }) => (
                      <button
                        key={slot}
                        type="button"
                        disabled={!available}
                        aria-pressed={time === slot}
                        onClick={() => {
                          setTime(slot);
                          setErrors((e) => ({ ...e, time: undefined }));
                        }}
                        className={`rounded-md border px-1 py-2 text-sm font-medium transition-all ${
                          !available
                            ? 'cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400 line-through'
                            : time === slot
                              ? 'border-brand bg-brand text-white'
                              : 'border-stone-300 bg-stone-50 text-stone-700 hover:border-brand hover:bg-stone-100'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                  {(errors.time || noSlots) && (
                    <p id="appt-time-error" className="mt-1.5 text-sm text-red-700">
                      {noSlots ? t.appointment.noSlots : errors.time}
                    </p>
                  )}
                </div>
              </div>

              <NameField
                id="appt-name"
                label={t.appointment.formName}
                value={values.name}
                error={errors.name}
                placeholder={t.form.namePlaceholder}
                onChange={setField('name')}
                bg="bg-stone-50"
              />
              <PhoneField
                id="appt-phone"
                label={t.appointment.formPhone}
                value={values.phone}
                error={errors.phone}
                placeholder={t.form.phonePlaceholder}
                onChange={setField('phone')}
                bg="bg-stone-50"
              />
              <Honeypot id="appt-website" label={t.form.honeypot} value={honeypot} onChange={setHoneypot} />
              <div ref={captchaRef} />

              <button type="submit" disabled={status === 'loading'} className={submitButtonClass(status)}>
                {label}
              </button>
              <p className="text-sm text-stone-600">{t.appointment.note}</p>
              <Consent t={t} lang={lang} />
            </form>
          </div>
        </div>
      </m.div>
    </m.div>
  );
}
