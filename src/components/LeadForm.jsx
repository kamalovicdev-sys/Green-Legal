import { Consent, Honeypot, NameField, PhoneField } from './FormFields.jsx';
import { submitButtonClass, useLeadForm } from './useLeadForm.js';

export default function LeadForm({ t, lang, showToast }) {
  const { values, setField, honeypot, setHoneypot, errors, status, handleSubmit, formRef, captchaRef, armCaptcha } =
    useLeadForm({ t, lang, type: 'lead', showToast });
  const label =
    { loading: t.contact.sending, success: t.contact.success, error: t.contact.error }[status] || t.contact.formBtn;

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} onFocus={armCaptcha} className="relative space-y-5">
      <h3 className="mb-6 text-2xl font-bold text-stone-900">{t.contact.formTitle}</h3>
      <NameField
        id="lead-name"
        label={t.contact.formName}
        value={values.name}
        error={errors.name}
        placeholder={t.form.namePlaceholder}
        onChange={setField('name')}
      />
      <PhoneField
        id="lead-phone"
        label={t.contact.formPhone}
        value={values.phone}
        error={errors.phone}
        placeholder={t.form.phonePlaceholder}
        onChange={setField('phone')}
      />
      <Honeypot id="lead-website" label={t.form.honeypot} value={honeypot} onChange={setHoneypot} />
      <div ref={captchaRef} />
      <button type="submit" disabled={status === 'loading'} className={submitButtonClass(status)}>
        {label}
      </button>
      <Consent t={t} lang={lang} />
    </form>
  );
}
