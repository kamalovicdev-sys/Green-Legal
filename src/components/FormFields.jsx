import { formatPhoneInput } from '../../shared/validation.js';
import { pathFor } from '../site.js';

const inputBase =
  'w-full rounded-lg border px-4 py-3 text-stone-900 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30';

function inputClass(error, bg) {
  return `${inputBase} ${bg} ${error ? 'border-red-600' : 'border-stone-300'}`;
}

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-red-700">
      {children}
    </p>
  );
}

export function NameField({ id, label, value, error, placeholder, onChange, bg = 'bg-white' }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-stone-700">
        {label}
      </label>
      <input
        id={id}
        name="name"
        type="text"
        autoComplete="name"
        required
        maxLength={100}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={inputClass(error, bg)}
        placeholder={placeholder}
      />
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export function PhoneField({ id, label, value, error, placeholder, onChange, bg = 'bg-white' }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-stone-700">
        {label}
      </label>
      <input
        id={id}
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required
        maxLength={20}
        value={value}
        onFocus={() => {
          if (!value) onChange('+998 ');
        }}
        onChange={(e) => onChange(formatPhoneInput(e.target.value))}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={inputClass(error, bg)}
        placeholder={placeholder}
      />
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

// Botlar uchun tuzoq: odam ko'rmaydi va to'ldirmaydi.
export function Honeypot({ id, label, value, onChange }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
      <label htmlFor={id}>{label}</label>
      <input id={id} name="website" type="text" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function Consent({ t, lang, dark = false }) {
  return (
    <p className={`text-xs leading-relaxed ${dark ? 'text-stone-300' : 'text-stone-600'}`}>
      {t.form.consentBefore}
      <a href={pathFor(lang, 'privacy')} className="font-medium text-brand-dark underline underline-offset-2 hover:text-brand">
        {t.form.consentLink}
      </a>
      {t.form.consentAfter}
    </p>
  );
}
