import React, { useState, useRef, useEffect } from 'react';
import { Mail, Phone, Send, Check, Copy, Loader2, CheckCircle2, AlertCircle, X, RotateCcw, UserPlus } from 'lucide-react';
import confetti from 'canvas-confetti';
import { PERSONAL_INFO } from '../data/portfolioData';
import { sanitizeInput, isValidEmail, checkRateLimit } from '../utils/security';
import { useModalA11y } from '../services/useModalA11y';
import { copyText } from '../services/clientUtils';
import { ContactPrefill, downloadVCard } from '../services/contactActions';
import { ui } from '../services/uiClasses';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefill?: ContactPrefill | null;
  language?: 'en' | 'de';
  onOpportunitySubmitted?: (opportunity: {
    company: string;
    contact: string;
    email: string;
    role: string;
    message: string;
  }) => void;
}

type Template = 'fulltime' | 'contract' | 'general';
type FieldErrors = Partial<Record<'name' | 'company' | 'email' | 'message', string>>;

const TEMPLATE_LABELS: Record<'en' | 'de', Record<Template, string>> = {
  en: {
    fulltime: 'Full-time role',
    contract: 'Contract / consulting',
    general: 'General',
  },
  de: {
    fulltime: 'Festanstellung',
    contract: 'Projekt / Beratung',
    general: 'Allgemein',
  },
};

const MESSAGE_PLACEHOLDERS: Record<'en' | 'de', Record<Template, string>> = {
  en: {
    fulltime: 'Tell me about the role, team and location…',
    contract: 'Tell me about the project, scope and timeline…',
    general: 'What would you like to talk about?',
  },
  de: {
    fulltime: 'Erzählen Sie kurz etwas über die Rolle, das Team und den Standort…',
    contract: 'Worum geht es im Projekt, Umfang und Zeitplan…',
    general: 'Worüber möchten Sie sprechen?',
  },
};

const MAX_MESSAGE = 1500;

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose, prefill, language = 'en', onOpportunitySubmitted }) => {
  const isDe = language === 'de';
  const labels = TEMPLATE_LABELS[isDe ? 'de' : 'en'];
  const placeholders = MESSAGE_PLACEHOLDERS[isDe ? 'de' : 'en'];
  const [template, setTemplate] = useState<Template>('fulltime');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<'email' | 'phone' | 'vcard' | null>(null);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const handleClose = () => {
    if (status === 'sending') return;
    onClose();
  };
  useModalA11y(isOpen, handleClose, dialogRef);

  // Reset success/error state and apply any incoming role/interview prefill when opened.
  useEffect(() => {
    if (isOpen && status !== 'sending') {
      setStatus((s) => (s === 'success' ? 'idle' : s));
      setErrorMessage(null);
      if (prefill?.template) setTemplate(prefill.template);
      if (prefill?.message) setMessage(prefill.message);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, prefill]);

  if (!isOpen) return null;

  const mailtoHref = `mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(
    `Opportunity inquiry from ${company || 'a recruiter'}`
  )}&body=${encodeURIComponent(message)}`;

  const validate = (cleanName: string, cleanCompany: string, cleanEmail: string, cleanMessage: string): FieldErrors => {
    const errs: FieldErrors = {};
    if (cleanName.length < 2) errs.name = isDe ? 'Bitte Namen eingeben.' : 'Please enter your name.';
    if (!isValidEmail(cleanEmail)) errs.email = isDe ? 'Bitte gültige E-Mail-Adresse eingeben.' : 'Please enter a valid email address.';
    if (cleanMessage.length < 10) errs.message = isDe ? 'Bitte eine kurze Nachricht eingeben (mind. 10 Zeichen).' : 'Please write a short message (at least 10 characters).';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Bots fill hidden fields — pretend success without sending.
    if (honeypot) {
      setStatus('success');
      return;
    }

    const cleanName = sanitizeInput(name, 100);
    const cleanCompany = sanitizeInput(company, 100);
    const cleanEmail = sanitizeInput(email, 120);
    const cleanPhone = sanitizeInput(phone, 30);
    const cleanMessage = sanitizeInput(message, MAX_MESSAGE);

    const errs = validate(cleanName, cleanCompany, cleanEmail, cleanMessage);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      const firstKey = Object.keys(errs)[0];
      dialogRef.current?.querySelector<HTMLElement>(`#contact-${firstKey}`)?.focus();
      return;
    }

    const rateLimit = checkRateLimit({ key: 'contact_form', maxRequests: 4, windowMs: 300000 });
    if (!rateLimit.allowed) {
      setErrorMessage(`Too many messages in a short time. Please try again in ${rateLimit.retryAfterSeconds}s, or email directly.`);
      setStatus('error');
      return;
    }

    setStatus('sending');

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${PERSONAL_INFO.email}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          company: cleanCompany || 'Not provided',
          email: cleanEmail,
          phone: cleanPhone || 'Not provided',
          inquiry_type: labels[template],
          message: cleanMessage,
          _subject: `Portfolio · ${labels[template]} · ${cleanName}${cleanCompany ? ` (${cleanCompany})` : ''}`,
          _replyto: cleanEmail,
          _template: 'table',
          _captcha: 'false',
          // Confirmation email to the sender
          _autoresponse: `Hi ${cleanName}, thanks for reaching out through my portfolio. I've received your message and will get back to you soon.\n\nBest regards,\n${PERSONAL_INFO.name}`,
          _honey: '',
        }),
      });

      // formsubmit returns { success: "true" | "false", message } — HTTP 200 alone isn't proof of delivery.
      let data: { success?: string | boolean; message?: string } = {};
      try {
        data = await response.json();
      } catch {
        // non-JSON body
      }
      const delivered = response.ok && (data.success === true || data.success === 'true');
      if (!delivered) {
        throw new Error(data.message || `Request failed (${response.status})`);
      }

      setStatus('success');
      try {
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 }, colors: ['#f2a541', '#f5b45e', '#fde3b8'] });
      } catch {
        // ignore
      }

      if (onOpportunitySubmitted) {
        onOpportunitySubmitted({
          company: cleanCompany || cleanName,
          contact: cleanName,
          email: cleanEmail,
          role:
            template === 'fulltime'
              ? 'Full-Time Engineering Role'
              : template === 'contract'
                ? 'Contract IoT/AI Project'
                : 'General Connection',
          message: cleanMessage,
        });
        // Let an already-mounted PortfolioTracker pick up the new entry.
        window.dispatchEvent(new Event('jeevan-pipeline-updated'));
      }
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        `Your message could not be sent${err instanceof Error && err.message ? ` (${err.message})` : ''}. You can retry, or email ${PERSONAL_INFO.email} directly.`
      );
    }
  };

  const handleCopy = async (text: string, type: 'email' | 'phone') => {
    if (await copyText(text)) {
      setCopied(type);
      window.setTimeout(() => setCopied(null), 2000);
    }
  };

  const resetForm = () => {
    setStatus('idle');
    setErrorMessage(null);
    setFieldErrors({});
    setMessage('');
  };

  const fieldClass = (key: keyof FieldErrors) =>
    `${ui.input} ${fieldErrors[key] ? '!border-danger/70 focus:!ring-danger/30' : ''}`;

  const FieldError = ({ id }: { id: keyof FieldErrors }) =>
    fieldErrors[id] ? (
      <p id={`contact-${id}-error`} className="mt-1 text-xs text-danger">
        {fieldErrors[id]}
      </p>
    ) : null;

  return (
    <div className={ui.overlay} onMouseDown={(e) => e.target === e.currentTarget && handleClose()}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        tabIndex={-1}
        className={`${ui.panel} max-w-xl overflow-hidden`}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 pt-5 pb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 id="contact-modal-title" className="font-display font-bold text-xl text-fg">
              {isDe ? 'Lassen Sie uns sprechen' : "Let's talk"}
            </h3>
            <p className="text-sm text-muted mt-1">
              {isDe ? 'Ihre Nachricht geht direkt an Jeevans Postfach.' : "Your message goes straight to Jeevan's inbox."}
            </p>
          </div>
          <button type="button" onClick={handleClose} className={ui.iconBtn} aria-label={isDe ? 'Kontaktformular schließen' : 'Close contact form'}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 sm:px-6 pb-5">
          {status === 'success' ? (
            <div className="text-center py-6 space-y-4" role="status">
              <div className="w-14 h-14 rounded-2xl bg-accent/15 text-accent-fg border border-accent/40 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h4 className="font-display font-bold text-xl text-fg">{isDe ? 'Nachricht gesendet' : 'Message sent'}</h4>
                <p className="text-sm text-muted max-w-sm mx-auto">
                  {isDe ? `Vielen Dank${name ? `, ${name}` : ''}. Jeevan meldet sich in Kürze unter ` : `Thank you${name ? `, ${name}` : ''}. Jeevan will get back to you at `}
                  <span className="text-accent-fg font-mono">{email}</span>.
                </p>
              </div>
              <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2">
                <button type="button" onClick={onClose} className={ui.btnPrimary} data-autofocus>
                  {isDe ? 'Fertig' : 'Done'}
                </button>
                <button type="button" onClick={resetForm} className={ui.btnSecondary}>
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isDe ? 'Weitere senden' : 'Send another'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {status === 'error' && errorMessage && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-danger-soft/60 border border-danger/40 text-danger text-xs flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <p>{errorMessage}</p>
                    <a href={mailtoHref} className="inline-flex items-center gap-1 font-semibold text-danger underline underline-offset-2">
                      <Mail className="w-3 h-3" /> Open in email app instead
                    </a>
                  </div>
                </div>
              )}

              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="hp_company_field">Do not fill this</label>
                <input
                  id="hp_company_field"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <fieldset>
                <legend className={ui.label}>{isDe ? 'Worum geht es?' : "What's this about?"}</legend>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(labels) as Template[]).map((t) => (
                    <button
                      type="button"
                      key={t}
                      aria-pressed={template === t}
                      onClick={() => setTemplate(t)}
                      className={`${ui.chip(template === t)} justify-center !px-2 text-center !whitespace-normal leading-tight`}
                    >
                      {labels[t]}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="contact-name" className={ui.label}>
                    {isDe ? 'Ihr Name *' : 'Your name *'}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isDe ? 'z. B. Sabine Weber' : 'e.g. Sabine Weber'}
                    aria-invalid={!!fieldErrors.name}
                    aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                    className={fieldClass('name')}
                  />
                  <FieldError id="name" />
                </div>
                <div>
                  <label htmlFor="contact-company" className={ui.label}>
                    {isDe ? 'Unternehmen' : 'Company'} <span className="font-normal text-subtle">{isDe ? '(optional)' : '(optional)'}</span>
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={isDe ? 'Firma oder Organisation' : 'Company or organization'}
                    className={ui.input}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="contact-email" className={ui.label}>
                    {isDe ? 'E-Mail *' : 'Email *'}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    aria-invalid={!!fieldErrors.email}
                    aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                    className={fieldClass('email')}
                  />
                  <FieldError id="email" />
                </div>
                <div>
                  <label htmlFor="contact-phone" className={ui.label}>
                    {isDe ? 'Telefon' : 'Phone'} <span className="font-normal text-subtle">(optional)</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+49 …"
                    className={ui.input}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className={ui.label}>
                  {isDe ? 'Nachricht *' : 'Message *'}
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  maxLength={MAX_MESSAGE}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={placeholders[template]}
                  aria-invalid={!!fieldErrors.message}
                  aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                  className={`${fieldClass('message')} leading-relaxed resize-y`}
                />
                <div className="flex items-start justify-between gap-3">
                  <FieldError id="message" />
                  <span className="ml-auto mt-1 text-xs text-subtle tabular-nums">
                    {message.length}/{MAX_MESSAGE}
                  </span>
                </div>
              </div>

              <div className="pt-1 flex justify-end">
                <button type="submit" disabled={status === 'sending'} className={`${ui.btnPrimary} w-full sm:w-auto justify-center`}>
                  {status === 'sending' ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Sending…
                    </>
                  ) : status === 'error' ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" />
                      Try again
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      {isDe ? 'Nachricht senden' : 'Send message'}
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Direct contact */}
        <div className="px-5 sm:px-6 py-3 border-t border-line bg-bg/40 flex flex-wrap items-center gap-2">
          <span className="text-xs text-subtle mr-1">{isDe ? 'Oder direkt erreichen:' : 'Or reach me directly:'}</span>
          <button
            type="button"
            onClick={() => handleCopy(PERSONAL_INFO.email, 'email')}
            className={`${ui.btnGhost} border border-line max-w-full`}
            aria-label={`Copy email address ${PERSONAL_INFO.email}`}
          >
            <Mail className="w-3.5 h-3.5 text-accent-fg shrink-0" />
            <span className="font-mono truncate">{PERSONAL_INFO.email}</span>
            {copied === 'email' ? <Check className="w-3 h-3 text-accent-fg" /> : <Copy className="w-3 h-3" />}
          </button>
          <button
            type="button"
            onClick={() => handleCopy(PERSONAL_INFO.phone, 'phone')}
            className={`${ui.btnGhost} border border-line`}
            aria-label={`Copy phone number ${PERSONAL_INFO.phone}`}
          >
            <Phone className="w-3.5 h-3.5 text-accent-fg" />
            <span className="font-mono">{PERSONAL_INFO.phone}</span>
            {copied === 'phone' ? <Check className="w-3 h-3 text-accent-fg" /> : <Copy className="w-3 h-3" />}
          </button>
          <button
            type="button"
            onClick={() => {
              downloadVCard();
              setCopied('vcard');
              window.setTimeout(() => setCopied(null), 2000);
            }}
            className={`${ui.btnGhost} border border-line`}
            aria-label="Download Jeevan Dutta contact card (.vcf)"
          >
            <UserPlus className="w-3.5 h-3.5 text-teal" />
            <span>{copied === 'vcard' ? 'Saved .vcf' : 'Save vCard'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
