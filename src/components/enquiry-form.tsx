import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';

const phoneCountries = [
 { id: 'IN', label: 'India', code: '+91', example: '9876543210' },
 { id: 'AE', label: 'United Arab Emirates', code: '+971', example: '501234567' },
 { id: 'SA', label: 'Saudi Arabia', code: '+966', example: '501234567' },
 { id: 'QA', label: 'Qatar', code: '+974', example: '33123456' },
 { id: 'OM', label: 'Oman', code: '+968', example: '92123456' },
 { id: 'KW', label: 'Kuwait', code: '+965', example: '50123456' },
 { id: 'BH', label: 'Bahrain', code: '+973', example: '36123456' },
 { id: 'GB', label: 'United Kingdom', code: '+44', example: '7700900123' },
 { id: 'US', label: 'United States', code: '+1', example: '2025550123' },
 { id: 'CA', label: 'Canada', code: '+1', example: '4165550123' },
 { id: 'SG', label: 'Singapore', code: '+65', example: '81234567' },
];

type FieldName = 'name' | 'phone' | 'email' | 'company' | 'message' | 'consent';
type FieldErrors = Partial<Record<FieldName, string>>;

export function EnquiryForm({ initialType = 'OHC partnership' }: { initialType?: string }) {
 const [type, setType] = useState(initialType);
 const [country, setCountry] = useState(phoneCountries[0]);
 const [busy, setBusy] = useState(false);
 const [done, setDone] = useState(false);
 const [error, setError] = useState('');
 const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
 const formId = useId();
 const phoneHintId = `${formId}-phone-hint`;
 const isOHC = type === 'OHC partnership';
 const phoneLength = country.example.length;
 const phonePattern = `[1-9][0-9]{${phoneLength - 1}}`;

 function clearFieldError(name: FieldName) {
  setFieldErrors(current => {
   if (!current[name]) return current;
   const next = { ...current };
   delete next[name];
   return next;
  });
 }

 function fieldProps(name: FieldName, description?: string) {
  return {
   name,
   'aria-invalid': Boolean(fieldErrors[name]),
   'aria-describedby': [description, fieldErrors[name] && `${formId}-${name}-error`].filter(Boolean).join(' ') || undefined,
   onChange: () => clearFieldError(name),
  };
 }

 function fieldError(name: FieldName) {
  return fieldErrors[name] && <span className="enquiry-field-error" id={`${formId}-${name}-error`}>{fieldErrors[name]}</span>;
 }

 function changeType(nextType: string) {
  setType(nextType);
  clearFieldError('company');
 }

 async function submit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  if (busy) return;

  const form = event.currentTarget;
  const fields = new FormData(form);
  const name = String(fields.get('name') ?? '').trim();
  const phone = String(fields.get('phone') ?? '').trim();
  const emailField = form.elements.namedItem('email') as HTMLInputElement;
  const email = emailField.value.trim();
  const company = String(fields.get('company') ?? '').trim();
  const message = String(fields.get('message') ?? '').trim();
  const consent = fields.has('consent');
  const errors: FieldErrors = {};

  if (name.length < 3 || name.length > 120) errors.name = 'Enter a name between 3 and 120 characters.';
  if (!new RegExp(`^${phonePattern}$`).test(phone)) {
   errors.phone = `Enter a ${phoneLength}-digit number for ${country.label}, e.g. ${country.example}.`;
  }
  if (email && emailField.validity.typeMismatch) errors.email = 'Enter a valid email address, e.g. name@example.com.';
  if (isOHC && (!company || company.length > 200)) errors.company = 'Enter a company name of up to 200 characters.';
  if (message.length > 2500) errors.message = 'Keep your message to 2,500 characters or fewer.';
  if (!consent) errors.consent = 'Please confirm that we may contact you about your enquiry.';

  setFieldErrors(errors);
  setError('');
  const firstInvalid = Object.keys(errors)[0];
  if (firstInvalid) {
   (form.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus();
   return;
  }

  setBusy(true);
  try {
   const response = await fetch('/api/enquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
    name,
    phone: `${country.code}${phone}`,
    email,
    company,
    enquiry_type: type,
    collection_mode: fields.get('collection_mode') || '',
    message,
    consent,
    }),
   });
   if (!response.ok) throw new Error('Enquiry submission failed');
   setDone(true);
  } catch {
   setError('We could not send your inquiry. Please contact any of the numbers listed on this page instead');
  } finally {
   setBusy(false);
  }
 }

 if (done) {
  return (
   <div className="form-success" role="status">
    <CheckCircle2 size={40} />
    <h3>Your enquiry has been received.</h3>
    <p>Our team will contact you to discuss your requirements. We will confirm any appointment separately.</p>
    <button className="button" type="button" onClick={() => setDone(false)}>Send another enquiry</button>
   </div>
  );
 }

 return (
  <div className="enquiry-form">
   <div className="form-tabs">
    <button type="button" aria-pressed={isOHC} onClick={() => changeType('OHC partnership')}>Factory OHC partnership</button>
    <button type="button" aria-pressed={!isOHC} onClick={() => changeType('Diagnostic enquiry')}>Diagnostics &amp; home collection</button>
   </div>
   <h3>{isOHC ? 'Request Factory OHC Partnership & Audit Software Demo' : 'Enquire About Diagnostics or Home Blood Sample Collection'}</h3>
   <form noValidate onSubmit={submit}>
    <div className="form-grid">
     <label>Full name *
      <input {...fieldProps('name')} required minLength={3} maxLength={120} placeholder="Your full name" autoComplete="name" />
      {fieldError('name')}
     </label>
     <fieldset className="enquiry-phone-field">
      <legend>Mobile number *</legend>
      <div className="enquiry-phone-controls">
       <select aria-label="Country calling code" autoComplete="tel-country-code" value={country.id} onChange={event => {
        const selected = phoneCountries.find(option => option.id === event.target.value);
        if (selected) setCountry(selected);
        clearFieldError('phone');
       }}>
        {phoneCountries.map(option => <option key={option.id} value={option.id}>{option.label} ({option.code})</option>)}
       </select>
       <input {...fieldProps('phone', phoneHintId)} type="tel" aria-label="Mobile number" inputMode="numeric"
        required minLength={phoneLength} maxLength={phoneLength} pattern={phonePattern}
        placeholder={country.example} autoComplete="tel-national" />
      </div>
      <span className="enquiry-phone-hint" id={phoneHintId}>{phoneLength} digits, without the country code or leading zero.</span>
      {fieldError('phone')}
     </fieldset>
     <label>Email address
      <input {...fieldProps('email')} type="email" placeholder="you@company.com" autoComplete="email" />
      {fieldError('email')}
     </label>
     {isOHC ? (
      <label>Company name *
       <input {...fieldProps('company')} required placeholder="Company / factory name" maxLength={200} />
       {fieldError('company')}
      </label>
     ) : (
      <label>Sample collection preference
       <select name="collection_mode">
        <option>Clinic visit</option>
        <option>Home sample collection</option>
        <option>Factory health camp</option>
       </select>
      </label>
     )}
    </div>
    <label>{isOHC ? 'Workforce size & requirements' : 'How can we help?'}
     <textarea {...fieldProps('message')} maxLength={2500} rows={3} placeholder={isOHC ? 'Tell us about your factory, location and workforce…' : 'Preferred test, area and collection requirements…'} />
     {fieldError('message')}
    </label>
    <label className="consent">
     <input {...fieldProps('consent')} type="checkbox" required />
     I consent to Akshar Healthcare contacting me about this enquiry. My details will be kept private.
    </label>
    {fieldError('consent')}
    {Object.keys(fieldErrors).length > 0 && <p className="form-error" role="alert">Please correct the highlighted fields and submit again.</p>}
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button" type="submit" disabled={busy}>{busy ? 'Sending enquiry…' : 'Submit Enquiry'} <ArrowUpRight size={17} /></button>
    <p className="fine-print">For emergencies, call our 24x7 helpline. Do not use this form for urgent medical care.</p>
   </form>
  </div>
 );
}
