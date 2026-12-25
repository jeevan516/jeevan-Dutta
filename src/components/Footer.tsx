import React from 'react';
import { Mail, Phone, Github, Linkedin, MapPin, ArrowUp, FileText, Clock } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { scrollToTop, useHamburgClock } from '../services/clientUtils';

interface FooterProps {
  onOpenContact: () => void;
  onOpenBrief: () => void;
  language?: 'en' | 'de';
}

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bg';

const PORTFOLIO_URL = 'https://jeevan516.github.io/jeevan-Dutta/';
const HEADING = 'font-semibold text-fg text-sm';
const QR_CODES = [
  { src: './linkedin-qr.svg', href: PERSONAL_INFO.linkedin, label: 'LinkedIn', file: 'jeevan-dutta-linkedin-qr.svg' },
  { src: './portfolio-qr.svg', href: PORTFOLIO_URL, label: 'Portfolio', file: 'jeevan-dutta-portfolio-qr.svg' },
];
const LINK = `inline-flex items-center gap-2 rounded-md hover:text-accent-fg transition-colors ${FOCUS_RING}`;

export const Footer: React.FC<FooterProps> = ({ onOpenContact, onOpenBrief, language = 'en' }) => {
  const isDe = language === 'de';
  const hamburgTime = useHamburgClock(isDe);

  return (
    <footer id="contact" className="border-t border-line bg-surface text-muted text-sm">
      {/* Contact call-to-action */}
      <div className="border-b border-line/80 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6 p-6 sm:p-8 rounded-3xl bg-surface/70 border border-line">
            <div className="space-y-2 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 text-xs text-accent-fg font-semibold">
                <span className="w-2 h-2 rounded-full bg-accent" />
                <span>{isDe ? 'Bereit für die nächste technische Herausforderung' : 'Ready for the next technical challenge'}</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-fg">
                {isDe ? 'Lassen Sie uns verlässliche Systeme bauen' : "Let's Build Resilient Systems Together"}
              </h3>
              <p className="text-muted text-sm max-w-xl">
                {isDe
                  ? 'Offen für Rollen als AI Engineer, Forward Deployed (AI) Engineer, Agentic AI / LLM Engineer, MLOps- oder ML Engineer, Data Engineer, IT-Spezialist, Observability/SRE Engineer, Softwareentwickler oder IT-Netzwerk-Ingenieur in Hamburg, bundesweit oder remote.'
                  : 'Open to roles as an AI Engineer, Forward Deployed (AI) Engineer, Agentic AI / LLM Engineer, MLOps or ML Engineer, Data Engineer, IT Specialist, Observability/SRE Engineer, Software Developer, Data Analyst, or IT Support / Network Engineer in Hamburg, Germany or remote.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                id="footer-contact-btn"
                onClick={onOpenContact}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-on-accent font-bold text-sm transition-colors ${FOCUS_RING}`}
              >
                <Mail className="w-4 h-4" />
                <span>{isDe ? 'Kontakt aufnehmen' : 'Get in Touch'}</span>
              </button>
              <button
                id="footer-brief-btn"
                onClick={onOpenBrief}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-line-strong hover:border-line-strong text-fg hover:text-fg text-sm font-semibold transition-colors ${FOCUS_RING}`}
              >
                <FileText className="w-4 h-4 text-teal" />
                <span>{isDe ? 'Recruiter-Brief' : 'Recruiter Brief'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_0.8fr_auto] gap-x-10 gap-y-10">
          {/* Identity */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden ring-2 ring-accent-fg/40 shrink-0 bg-surface-2">
                <img src="./jeevan-dutta.jpg" alt="" className="w-full h-full object-cover object-top" />
              </div>
              <div>
                <div className="font-display font-bold text-fg text-base">{PERSONAL_INFO.name}</div>
                <div className="text-xs text-muted">{isDe ? 'M.Sc. Informatik · TU Clausthal' : 'MSc Informatics · TU Clausthal'}</div>
              </div>
            </div>
            <p className="text-muted text-sm leading-relaxed max-w-sm">
              {isDe
                ? 'AI Engineer (Agentic AI, LLMs, MLOps) aus Hamburg. Bootcamp für KI- & ML-Engineering bei neuefische abgeschlossen (40 Projekte). Ab sofort verfügbar.'
                : 'AI Engineer (agentic AI, LLMs, MLOps) based in Hamburg, Germany. Completed the neuefische AI & ML Engineering bootcamp (40 projects). Available immediately.'}
            </p>
            {hamburgTime && (
              <div className="flex items-center gap-2 font-mono text-xs text-muted">
                <Clock className="w-3.5 h-3.5 text-accent-fg" />
                <span>Hamburg {hamburgTime}</span>
              </div>
            )}
          </div>

          {/* Direct contact */}
          <div className="space-y-3">
            <h4 className={HEADING}>{isDe ? 'Kontakt' : 'Contact'}</h4>
            <ul className="space-y-1">
              <li className="flex">
                <a href={`mailto:${PERSONAL_INFO.email}`} className={`${LINK} break-all`}>
                  <Mail className="w-4 h-4 text-subtle shrink-0" />
                  <span>{PERSONAL_INFO.email}</span>
                </a>
              </li>
              <li className="flex">
                <a href={`tel:${PERSONAL_INFO.phone.replace(/\s+/g, '')}`} className={LINK}>
                  <Phone className="w-4 h-4 text-subtle shrink-0" />
                  <span>{PERSONAL_INFO.phone}</span>
                </a>
              </li>
              <li className="flex items-center gap-2 min-h-[40px]">
                <MapPin className="w-4 h-4 text-subtle shrink-0" />
                <span>{isDe ? 'Hamburg, Deutschland' : 'Hamburg, Germany'}</span>
              </li>
            </ul>
          </div>

          {/* Links */}
          <div className="space-y-3">
            <h4 className={HEADING}>Links</h4>
            <ul className="space-y-1">
              <li className="flex">
                <a href={PERSONAL_INFO.github} target="_blank" rel="noopener noreferrer" className={LINK}>
                  <Github className="w-4 h-4 text-subtle" />
                  <span>GitHub</span>
                </a>
              </li>
              <li className="flex">
                <a href={PERSONAL_INFO.linkedin} target="_blank" rel="noopener noreferrer" className={LINK}>
                  <Linkedin className="w-4 h-4 text-subtle" />
                  <span>LinkedIn</span>
                </a>
              </li>
              <li className="flex">
                <button onClick={onOpenBrief} className={LINK}>
                  <FileText className="w-4 h-4 text-subtle" />
                  <span>{isDe ? 'Recruiter-Brief' : 'Recruiter Brief'}</span>
                </button>
              </li>
              <li className="flex">
                <button onClick={scrollToTop} className={LINK}>
                  <ArrowUp className="w-4 h-4 text-subtle" />
                  <span>{isDe ? 'Nach oben' : 'Back to top'}</span>
                </button>
              </li>
            </ul>
          </div>

          {/* QR codes: scan on a phone, or download to share */}
          <div className="space-y-3">
            <h4 className={HEADING}>{isDe ? 'Scannen & Verbinden' : 'Scan to connect'}</h4>
            <div className="flex gap-4">
              {QR_CODES.map((qr) => (
                <figure key={qr.label} className="flex flex-col items-center gap-2">
                  <a
                    href={qr.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={isDe ? `${qr.label} per Scan öffnen` : `Scan to open my ${qr.label}`}
                    className={`block w-32 h-32 p-1.5 bg-white rounded-xl border border-line-strong hover:border-accent/60 transition-colors ${FOCUS_RING}`}
                  >
                    <img src={qr.src} alt={`QR code for my ${qr.label}`} width={116} height={116} className="w-full h-full" loading="lazy" />
                  </a>
                  <figcaption className="text-xs text-subtle text-center">
                    {qr.label} ·{' '}
                    <a href={qr.src} download={qr.file} className={`underline underline-offset-2 hover:text-accent-fg rounded ${FOCUS_RING}`}>
                      {isDe ? 'laden' : 'download'}
                    </a>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-6 mt-10 border-t border-line/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-subtle text-center">
          <div>
            &copy; {new Date().getFullYear()} {PERSONAL_INFO.name} · {isDe ? 'Hamburg, Deutschland' : 'Hamburg, Germany'}
          </div>
          <div>{isDe ? 'M.Sc. Informatik (TU Clausthal) · Offen für neue Aufgaben' : 'MSc Informatics (TU Clausthal) · Open to opportunities'}</div>
        </div>
      </div>
    </footer>
  );
};
