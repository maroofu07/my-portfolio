'use client';

import { useId, useState, type FormEvent } from 'react';
import { site } from '@/data/site';
import { cn, EMAIL_RE } from '@/lib/utils';

type Fields = { name: string; email: string; subject: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Status = 'idle' | 'sending' | 'success' | 'error';

const EMPTY: Fields = { name: '', email: '', subject: '', message: '' };

export function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your name.';
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Please enter a valid email address.';
  if (f.subject.trim().length < 3) e.subject = 'Please add a short subject.';
  if (f.message.trim().length < 10) e.message = 'Message should be at least 10 characters.';
  else if (f.message.length > 2000) e.message = 'Message is too long (2000 characters max).';
  return e;
}

export function ContactForm() {
  const uid = useId();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [honey, setHoney] = useState('');

  const update = (k: keyof Fields) => (e: { target: { value: string } }) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === 'sending') return;
    const errs = validate(fields);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = (Object.keys(errs) as (keyof Fields)[])[0];
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    if (honey) { setStatus('success'); return; } // bots: pretend success, send nothing
    setStatus('sending');
    try {
      const res = await fetch(site.contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: fields.name.trim(),
          email: fields.email.trim(),
          message: fields.message.trim(),
          _subject: `[maroof.dev] ${fields.subject.trim()}`,
          _captcha: 'false',
          _template: 'table',
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: string | boolean };
      if (!res.ok || data.success === false || data.success === 'false') throw new Error('send failed');
      setStatus('success');
      setFields(EMPTY);
    } catch {
      setStatus('error');
    }
  }

  const input = (k: keyof Fields) =>
    cn(
      'w-full rounded-sm border bg-[#3C3C3C] px-3 py-2.5 text-base text-fg placeholder:text-muted sm:py-2 sm:text-sm focus:border-status focus:outline-none',
      errors[k] ? 'border-[#F48771]' : 'border-line',
    );

  if (status === 'success') {
    return (
      <div role="status" className="rounded-sm border border-syn-green/50 bg-syn-green/10 p-4 text-sm">
        <p className="font-semibold text-syn-green">Message sent.</p>
        <p className="mt-1 text-fg2">Thanks for reaching out. I&apos;ll get back to you soon.</p>
        <button type="button" onClick={() => setStatus('idle')} className="mt-3 text-syn-keyword hover:underline">Send another message</button>
      </div>
    );
  }

  const Field = ({ k, label, children }: { k: keyof Fields; label: string; children: React.ReactNode }) => (
    <div>
      <label htmlFor={`${uid}-${k}`} className="mb-1 block text-xs text-fg2">{label}</label>
      {children}
      {errors[k] && <p id={`${uid}-${k}-err`} className="mt-1 text-xs text-[#F48771]">{errors[k]}</p>}
    </div>
  );

  const aria = (k: keyof Fields) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${uid}-${k}-err` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4" aria-label="Contact form">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field k="name" label="Name">
          <input id={`${uid}-name`} className={input('name')} value={fields.name} onChange={update('name')} autoComplete="name" maxLength={100} {...aria('name')} />
        </Field>
        <Field k="email" label="Email">
          <input id={`${uid}-email`} type="email" className={input('email')} value={fields.email} onChange={update('email')} autoComplete="email" maxLength={150} {...aria('email')} />
        </Field>
      </div>
      <Field k="subject" label="Subject">
        <input id={`${uid}-subject`} className={input('subject')} value={fields.subject} onChange={update('subject')} maxLength={150} {...aria('subject')} />
      </Field>
      <Field k="message" label="Message">
        <textarea id={`${uid}-message`} rows={6} className={cn(input('message'), 'resize-y')} value={fields.message} onChange={update('message')} maxLength={2100} {...aria('message')} />
      </Field>
      {/* Honeypot: hidden from people, filled by bots. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label>Leave this empty<input tabIndex={-1} autoComplete="off" value={honey} onChange={(e) => setHoney(e.target.value)} /></label>
      </div>
      {status === 'error' && (
        <p role="alert" className="rounded-sm border border-[#F48771]/60 bg-[#F48771]/10 p-3 text-sm text-[#F48771]">
          Sorry, the message could not be sent.{' '}
          {site.email ? (<>Please try again or email me directly at <a className="underline" href={`mailto:${site.email}`}>{site.email}</a>.</>) : 'Please try again later.'}
        </p>
      )}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="min-h-11 rounded-sm bg-status px-5 py-2 text-sm font-medium text-white transition hover:brightness-110 active:brightness-95 disabled:opacity-60 lg:min-h-0 lg:px-4"
      >
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
