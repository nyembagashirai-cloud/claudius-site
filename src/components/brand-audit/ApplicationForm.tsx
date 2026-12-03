'use client';

import { useEffect, useRef, useState } from 'react';
import {
  budgetOptions,
  heardAboutOptions,
  industries,
  investmentOptions,
} from '@/content/brand-audit';
import { readAttribution, trackCampaign, type Attribution } from './attribution';

type Status = 'idle' | 'sending' | 'sent' | 'error';

type Values = {
  fullName: string;
  role: string;
  businessName: string;
  industry: string;
  email: string;
  phone: string;
  businessSummary: string;
  challenge: string;
  goals2027: string;
  website: string;
  socialLinks: string;
  location: string;
  investmentPlans: string;
  monthlyBudget: string;
  heardAbout: string;
  contactConsent: boolean;
  marketingConsent: boolean;
};

const EMPTY: Values = {
  fullName: '',
  role: '',
  businessName: '',
  industry: '',
  email: '',
  phone: '',
  businessSummary: '',
  challenge: '',
  goals2027: '',
  website: '',
  socialLinks: '',
  location: '',
  investmentPlans: '',
  monthlyBudget: '',
  heardAbout: '',
  contactConsent: false,
  marketingConsent: false,
};

const REQUIRED_ORDER: (keyof Values)[] = [
  'fullName', 'role', 'businessName', 'industry', 'email', 'phone',
  'businessSummary', 'challenge', 'goals2027', 'website', 'contactConsent',
];

/** Mirrors the server rules so people see problems before they submit. */
function validate(v: Values) {
  const e: Partial<Record<keyof Values, string>> = {};
  const need = (k: keyof Values, label: string, min = 1) => {
    const value = String(v[k]).trim();
    if (!value) e[k] = `${label} is required.`;
    else if (value.length < min) e[k] = `${label} needs at least ${min} characters.`;
  };
  need('fullName', 'Full name', 2);
  need('role', 'Job title or role');
  need('businessName', 'Business name');
  if (!v.industry) e.industry = 'Industry is required.';
  if (!v.email.trim()) e.email = 'Email address is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'Please enter a valid email address.';
  if (!v.phone.trim()) e.phone = 'Phone or WhatsApp number is required.';
  else if (!/^[+()\d\s-]{7,}$/.test(v.phone.trim()) || v.phone.replace(/\D/g, '').length < 7)
    e.phone = 'Please enter a valid phone or WhatsApp number.';
  need('businessSummary', 'Business description', 10);
  need('challenge', 'Biggest branding or marketing challenge', 10);
  need('goals2027', 'Goals for 2027', 10);
  if (v.website.trim() && !/^(https?:\/\/)?[^\s/]+\.[^\s]{2,}/i.test(v.website.trim()))
    e.website = 'Please enter a valid website address.';
  if (!v.contactConsent) e.contactConsent = 'Please confirm that we may contact you about your application.';
  return e;
}

function newKey() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

export default function ApplicationForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);

  const keyRef = useRef<string>('');
  const renderedAt = useRef<number>(0);
  const started = useRef(false);
  const attribution = useRef<Attribution>({});
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  useEffect(() => {
    keyRef.current = newKey();
    renderedAt.current = Date.now();
    attribution.current = readAttribution();
  }, []);

  useEffect(() => {
    if (status === 'sent') successRef.current?.focus();
  }, [status]);

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function onFirstInteraction() {
    if (started.current) return;
    started.current = true;
    trackCampaign('start', attribution.current);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      setStatus('error');
      setMessage('Please check the highlighted fields.');
      const first = REQUIRED_ORDER.find((k) => found[k]);
      if (first) document.getElementById(`ba-${first}`)?.focus();
      return;
    }

    setStatus('sending');
    setMessage(null);

    try {
      const res = await fetch('/api/brand-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          ...attribution.current,
          submissionKey: keyRef.current,
          company_url: honeypot.current?.value ?? '',
          elapsedMs: Date.now() - renderedAt.current,
        }),
      });
      const body = await res.json().catch(() => ({}));

      if (res.status === 410) {
        setClosed(true);
        return;
      }
      if (!res.ok) {
        if (body.fields) setErrors(body.fields);
        throw new Error(body.error ?? 'Something went wrong. Your answers are still here, so please try again.');
      }

      setStatus('sent');
      setValues(EMPTY);
      keyRef.current = newKey();
    } catch (err) {
      setStatus('error');
      setMessage(
        err instanceof TypeError
          ? 'We could not reach the server. Check your connection and try again. Your answers are still here.'
          : err instanceof Error
            ? err.message
            : 'Something went wrong. Please try again.',
      );
      requestAnimationFrame(() => summaryRef.current?.focus());
    }
  }

  if (closed) {
    return (
      <div className="ba-done" role="status">
        <p className="t-display-l">Applications have now closed.</p>
        <p className="t-body-l mt-6 text-teal-100">
          Thank you for your interest. You can still talk to us about your brand at any time.
        </p>
      </div>
    );
  }

  if (status === 'sent') {
    return (
      <div className="ba-done" ref={successRef} tabIndex={-1} role="status" aria-live="polite">
        <p className="t-label mb-5 text-teal-100">Application received</p>
        <p className="t-display-l max-w-[18ch]">Thank you for applying!</p>
        <p className="t-body-l mt-6 max-w-[46ch]">
          We’ve received your application and our team will be in touch after reviewing it.
        </p>
      </div>
    );
  }

  const field = (
    key: keyof Values,
    label: string,
    opts: {
      required?: boolean;
      type?: string;
      autoComplete?: string;
      wide?: boolean;
      hint?: string;
      inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
    } = {},
  ) => {
    const id = `ba-${key}`;
    const err = errors[key];
    const describedBy = [opts.hint ? `${id}-hint` : '', err ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;
    return (
      <div className={`field ${opts.wide ? 'field-wide' : ''}`} data-invalid={err ? 'true' : undefined}>
        <label htmlFor={id}>
          {label}
          {opts.required ? <span aria-hidden> *</span> : <span className="ba-optional"> (optional)</span>}
        </label>
        <input
          id={id}
          name={key}
          type={opts.type ?? 'text'}
          inputMode={opts.inputMode}
          autoComplete={opts.autoComplete}
          required={opts.required}
          aria-required={opts.required || undefined}
          aria-invalid={err ? true : undefined}
          aria-describedby={describedBy}
          value={values[key] as string}
          onChange={(e) => set(key, e.target.value as never)}
        />
        {opts.hint ? <p id={`${id}-hint`} className="ba-hint">{opts.hint}</p> : null}
        {err ? <p id={`${id}-error`} className="ba-error">{err}</p> : null}
      </div>
    );
  };

  const area = (key: keyof Values, label: string, hint?: string) => {
    const id = `ba-${key}`;
    const err = errors[key];
    const describedBy = [hint ? `${id}-hint` : '', err ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;
    return (
      <div className="field field-wide" data-invalid={err ? 'true' : undefined}>
        <label htmlFor={id}>
          {label}
          <span aria-hidden> *</span>
        </label>
        <textarea
          id={id}
          name={key}
          rows={3}
          required
          aria-required
          aria-invalid={err ? true : undefined}
          aria-describedby={describedBy}
          maxLength={2000}
          value={values[key] as string}
          onChange={(e) => set(key, e.target.value as never)}
        />
        {hint ? <p id={`${id}-hint`} className="ba-hint">{hint}</p> : null}
        {err ? <p id={`${id}-error`} className="ba-error">{err}</p> : null}
      </div>
    );
  };

  const select = (key: keyof Values, label: string, options: string[], required = false) => {
    const id = `ba-${key}`;
    const err = errors[key];
    return (
      <div className="field" data-invalid={err ? 'true' : undefined}>
        <label htmlFor={id}>
          {label}
          {required ? <span aria-hidden> *</span> : <span className="ba-optional"> (optional)</span>}
        </label>
        <select
          id={id}
          name={key}
          required={required}
          aria-required={required || undefined}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `${id}-error` : undefined}
          value={values[key] as string}
          onChange={(e) => set(key, e.target.value as never)}
        >
          <option value="">{required ? 'Select one' : 'Choose (optional)'}</option>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        {err ? <p id={`${id}-error`} className="ba-error">{err}</p> : null}
      </div>
    );
  };

  const sending = status === 'sending';

  return (
    <form
      onSubmit={onSubmit}
      onFocusCapture={onFirstInteraction}
      className="ba-form"
      noValidate
      aria-busy={sending}
      aria-describedby="ba-required-note"
    >
      <p id="ba-required-note" className="ba-hint field-wide">
        Fields marked * are required.
      </p>

      <div
        ref={summaryRef}
        tabIndex={-1}
        role="alert"
        className="ba-summary field-wide"
        hidden={!(status === 'error' && message)}
      >
        {message}
      </div>

      <fieldset className="ba-fieldset">
        <legend className="ba-legend"><span className="t-index">01</span> About you</legend>
        {field('fullName', 'Full name', { required: true, autoComplete: 'name' })}
        {field('role', 'Job title or role', { required: true, autoComplete: 'organization-title' })}
        {field('email', 'Email address', { required: true, type: 'email', autoComplete: 'email', inputMode: 'email' })}
        {field('phone', 'Phone or WhatsApp number', { required: true, type: 'tel', autoComplete: 'tel', inputMode: 'tel', hint: 'Include the country code, for example +263 77 123 4567.' })}
      </fieldset>

      <fieldset className="ba-fieldset">
        <legend className="ba-legend"><span className="t-index">02</span> Your business</legend>
        {field('businessName', 'Business name', { required: true, autoComplete: 'organization' })}
        {select('industry', 'Industry', industries, true)}
        {area('businessSummary', 'What does your business do?', 'A short description of the business and what it offers.')}
        {area('challenge', 'Biggest branding or marketing challenge')}
        {area('goals2027', 'Main business or marketing goals for 2027')}
      </fieldset>

      <fieldset className="ba-fieldset">
        <legend className="ba-legend"><span className="t-index">03</span> A little more <span className="ba-optional">(optional)</span></legend>
        {field('website', 'Website', { type: 'url', inputMode: 'url', autoComplete: 'url', hint: 'For example yourbusiness.co.zw' })}
        {field('location', 'Business location', { autoComplete: 'address-level2', hint: 'City or town' })}
        <div className="field field-wide">
          <label htmlFor="ba-socialLinks">
            Social media links<span className="ba-optional"> (optional)</span>
          </label>
          <textarea
            id="ba-socialLinks"
            name="socialLinks"
            rows={2}
            maxLength={600}
            aria-describedby="ba-socialLinks-hint"
            value={values.socialLinks}
            onChange={(e) => set('socialLinks', e.target.value)}
          />
          <p id="ba-socialLinks-hint" className="ba-hint">Instagram, Facebook, LinkedIn or TikTok, one per line.</p>
        </div>
        {select('investmentPlans', 'Planning to invest in marketing support in 2027?', investmentOptions)}
        {select('monthlyBudget', 'Indicative monthly marketing budget', budgetOptions)}
        {select('heardAbout', 'How did you hear about this campaign?', heardAboutOptions)}
      </fieldset>

      <div className="ba-consents field-wide">
        <div className="ba-check" data-invalid={errors.contactConsent ? 'true' : undefined}>
          <input
            id="ba-contactConsent"
            type="checkbox"
            name="contactConsent"
            required
            aria-required
            aria-invalid={errors.contactConsent ? true : undefined}
            aria-describedby={errors.contactConsent ? 'ba-contactConsent-error' : undefined}
            checked={values.contactConsent}
            onChange={(e) => set('contactConsent', e.target.checked)}
          />
          <label htmlFor="ba-contactConsent">
            I understand that Claudius &amp; Co. may contact me about this application. <span aria-hidden>*</span>
          </label>
        </div>
        {errors.contactConsent ? (
          <p id="ba-contactConsent-error" className="ba-error">{errors.contactConsent}</p>
        ) : null}

        <div className="ba-check">
          <input
            id="ba-marketingConsent"
            type="checkbox"
            name="marketingConsent"
            checked={values.marketingConsent}
            onChange={(e) => set('marketingConsent', e.target.checked)}
          />
          <label htmlFor="ba-marketingConsent">
            Send me occasional marketing updates from Claudius &amp; Co. (optional, and not required to apply).
          </label>
        </div>

        <p className="ba-privacy">
          We use the information you share to assess your application and to follow up with you about it.
          Submitting an application does not guarantee selection for an audit.
        </p>
      </div>

      {/* Honeypot: hidden from people and from assistive technology. */}
      <div aria-hidden className="ba-hp">
        <label htmlFor="ba-company_url">Company URL</label>
        <input id="ba-company_url" ref={honeypot} name="company_url" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="field-wide flex flex-wrap items-center gap-6">
        <button type="submit" className="btn btn-lg" disabled={sending}>
          {sending ? 'Submitting your application…' : 'Apply for your free brand audit'}
          <span className="arrow" aria-hidden>→</span>
        </button>
        <p className="sr-only" role="status" aria-live="polite">
          {sending ? 'Submitting your application.' : ''}
        </p>
      </div>
    </form>
  );
}
