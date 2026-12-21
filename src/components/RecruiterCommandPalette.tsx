import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Briefcase,
  CalendarClock,
  Check,
  Command,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  Github,
  Linkedin,
  Mail,
  Phone,
  Search,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { copyText, useTransientKey } from '../services/clientUtils';
import { ContactPrefill, downloadVCard } from '../services/contactActions';
import { playTactileClick } from '../services/soundFx';

interface RecruiterCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenContact: (prefill?: ContactPrefill) => void;
  onOpenResume: () => void;
  onOpenBrief: () => void;
  onOpenChatbot: () => void;
  onJumpToSection: (id: string) => void;
  language?: 'en' | 'de';
}

interface PaletteItem {
  id: string;
  group: 'reach' | 'navigate';
  label: string;
  labelDe: string;
  hint: string;
  hintDe: string;
  keywords: string;
  icon: typeof Mail;
  keepOpen?: boolean;
  run: () => void;
}

export const RecruiterCommandPalette: React.FC<RecruiterCommandPaletteProps> = ({
  isOpen,
  onClose,
  onOpenContact,
  onOpenResume,
  onOpenBrief,
  onOpenChatbot,
  onJumpToSection,
  language = 'en',
}) => {
  const isDe = language === 'de';
  const reduce = !!useReducedMotion();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedId, markCopied] = useTransientKey<string>(1800);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    const t = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 30);
    return () => window.clearTimeout(t);
  }, [isOpen]);

  const items: PaletteItem[] = useMemo(
    () => [
      {
        id: 'intro-call',
        group: 'reach',
        label: 'Request a 15-min Intro Call / Interview',
        labelDe: '15-Min-Kennenlerngespräch anfragen',
        hint: 'Pre-filled message',
        hintDe: 'Vorausgefüllt',
        keywords: 'schedule book call interview phone screen intro chat recruit',
        icon: CalendarClock,
        run: () =>
          onOpenContact({
            template: 'fulltime',
            message: isDe
              ? 'Hallo Jeevan, wir möchten dich gern zu einem kurzen 15-minütigen Kennenlerngespräch für eine offene Position einladen. Wann passt es dir diese Woche?'
              : 'Hi Jeevan, we reviewed your portfolio and would love to schedule a quick 15-minute intro call about an open engineering role. What times work well for you this week?',
          }),
      },
      {
        id: 'copy-email',
        group: 'reach',
        label: `Copy Email · ${PERSONAL_INFO.email}`,
        labelDe: `E-Mail kopieren · ${PERSONAL_INFO.email}`,
        hint: copiedId === 'copy-email' ? 'Copied!' : 'Clipboard',
        hintDe: copiedId === 'copy-email' ? 'Kopiert!' : 'Zwischenablage',
        keywords: 'email mail gmail copy direct contact reach',
        icon: copiedId === 'copy-email' ? Check : Copy,
        keepOpen: true,
        run: () => {
          void copyText(PERSONAL_INFO.email).then((ok) => ok && markCopied('copy-email'));
        },
      },
      {
        id: 'copy-phone',
        group: 'reach',
        label: `Copy Phone · ${PERSONAL_INFO.phone}`,
        labelDe: `Telefon kopieren · ${PERSONAL_INFO.phone}`,
        hint: copiedId === 'copy-phone' ? 'Copied!' : 'Hamburg',
        hintDe: copiedId === 'copy-phone' ? 'Kopiert!' : 'Hamburg',
        keywords: 'phone call mobile tel whatsapp number hamburg',
        icon: copiedId === 'copy-phone' ? Check : Phone,
        keepOpen: true,
        run: () => {
          void copyText(PERSONAL_INFO.phone).then((ok) => ok && markCopied('copy-phone'));
        },
      },
      {
        id: 'save-vcard',
        group: 'reach',
        label: 'Save Contact Card (.vcf vCard)',
        labelDe: 'Visitenkarte speichern (.vcf vCard)',
        hint: 'Outlook / Phone',
        hintDe: 'Outlook / Handy',
        keywords: 'vcard vcf contact outlook apple contacts save download',
        icon: UserPlus,
        run: () => downloadVCard(),
      },
      {
        id: 'download-cv',
        group: 'reach',
        label: 'Download Tailored CV / Resume (PDF)',
        labelDe: 'Lebenslauf als PDF herunterladen',
        hint: 'EN & DE',
        hintDe: 'EN & DE',
        keywords: 'cv resume pdf download lebenslauf print',
        icon: Download,
        run: onOpenResume,
      },
      {
        id: 'executive-brief',
        group: 'reach',
        label: 'Open 1-Page Executive Recruiter Brief',
        labelDe: '1-Seiten Recruiter-Kurzprofil öffnen',
        hint: 'Copy / Print',
        hintDe: 'Kopieren / Drucken',
        keywords: 'brief executive summary one pager print hiring manager',
        icon: FileText,
        run: onOpenBrief,
      },
      {
        id: 'contact-modal',
        group: 'reach',
        label: 'Send Direct Message',
        labelDe: 'Direktnachricht senden',
        hint: 'Direct inbox',
        hintDe: 'Direkt an Postfach',
        keywords: 'message contact form email send inquiry',
        icon: Mail,
        run: () => onOpenContact(),
      },
      {
        id: 'ask-bot',
        group: 'reach',
        label: 'Ask AI Career Assistant about Jeevan',
        labelDe: 'KI-Karriereassistenten zu Jeevan fragen',
        hint: 'Instant Q&A',
        hintDe: 'Sofort-Antwort',
        keywords: 'chatbot bot ai assistant ask questions visa salary skills',
        icon: Bot,
        run: onOpenChatbot,
      },
      {
        id: 'open-linkedin',
        group: 'reach',
        label: 'Open LinkedIn Profile',
        labelDe: 'LinkedIn-Profil öffnen',
        hint: 'External',
        hintDe: 'Extern',
        keywords: 'linkedin social profile network',
        icon: Linkedin,
        run: () => window.open(PERSONAL_INFO.linkedin, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'open-github',
        group: 'reach',
        label: 'Open GitHub Profile (jeevan516)',
        labelDe: 'GitHub-Profil öffnen (jeevan516)',
        hint: 'Code & CI',
        hintDe: 'Code & CI',
        keywords: 'github code repos ci actions portfolio',
        icon: Github,
        run: () => window.open(PERSONAL_INFO.github, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'jump-fast-track',
        group: 'navigate',
        label: 'Recruiter Fast-Track & Role Fit Lens',
        labelDe: 'Recruiter Fast-Track & Rollen-Match',
        hint: '#recruiter-fast-track',
        hintDe: '#recruiter-fast-track',
        keywords: 'recruiter fast track hiring availability notice role match fit',
        icon: Sparkles,
        run: () => onJumpToSection('recruiter-fast-track'),
      },
      {
        id: 'jump-playground',
        group: 'navigate',
        label: 'Interactive CS Systems Playground',
        labelDe: 'Interaktiver Systeme-Playground',
        hint: '#cs-playground',
        hintDe: '#cs-playground',
        keywords: 'playground architecture pipeline fault tolerance systems simulation',
        icon: Cpu,
        run: () => onJumpToSection('cs-playground'),
      },
      {
        id: 'jump-rail',
        group: 'navigate',
        label: 'Project · Rail Delay Copilot (Personal Project)',
        labelDe: 'Projekt · Rail Delay Copilot (Eigenes Projekt)',
        hint: '22,398 trains',
        hintDe: '22.398 Züge',
        keywords: 'rail delay copilot train personal project lightgbm dbt rag catch',
        icon: ArrowRight,
        run: () => onJumpToSection('project-card-rail-delay-copilot'),
      },
      {
        id: 'jump-twin-desk',
        group: 'navigate',
        label: 'Project · Twin Desk: Fine-tuning + RAG (neuefische)',
        labelDe: 'Projekt · Twin Desk: Fine-Tuning + RAG (neuefische)',
        hint: 'verdict: revise',
        hintDe: 'Urteil: überarbeiten',
        keywords: 'twin desk fine-tuning lora peft rag adapter smollm2 qdrant evaluation answerability gate',
        icon: ArrowRight,
        run: () => onJumpToSection('project-card-nf-twin-desk'),
      },
      {
        id: 'jump-flood',
        group: 'navigate',
        label: 'Project · Pegelwache Stade: Elbe Water Levels (Personal Project)',
        labelDe: 'Projekt · Pegelwache Stade: Elbe-Pegel (Eigenes Projekt)',
        hint: '13 gauges',
        hintDe: '13 Pegel',
        keywords: 'flood early warning water level pegel elbe stade tide pegelonline storm surge hochwasser',
        icon: ArrowRight,
        run: () => onJumpToSection('project-card-flood-early-warning'),
      },
      {
        id: 'jump-jobsearch',
        group: 'navigate',
        label: 'Project · Jobsearch: Honest Job Matching (Personal Project)',
        labelDe: 'Projekt · Jobsearch: Ehrliches Job-Matching (Eigenes Projekt)',
        hint: '13 CVs',
        hintDe: '13 Lebensläufe',
        keywords: 'jobsearch job search portal cv resume matching ats enhancv application approval agent bewerbung',
        icon: ArrowRight,
        run: () => onJumpToSection('project-card-job-search-portal'),
      },
      {
        id: 'jump-electricity',
        group: 'navigate',
        label: 'Project · Electricity & Fuel AI (Personal Project)',
        labelDe: 'Projekt · Strom- & Tankpreis-KI (Eigenes Projekt)',
        hint: '−27% MAE',
        hintDe: '−27 % MAE',
        keywords: 'electricity hours fuel tankerkoenig lightgbm mlflow conformal forecast',
        icon: ArrowRight,
        run: () => onJumpToSection('project-card-electricity-hours'),
      },
      {
        id: 'jump-live-interpreter',
        group: 'navigate',
        label: 'Project · Live Interpreter DE ↔ EN (Personal Project)',
        labelDe: 'Projekt · Live Interpreter DE ↔ EN (Eigenes Projekt)',
        hint: 'Teams + Chrome',
        hintDe: 'Teams + Chrome',
        keywords: 'live interpreter translate german english teams chrome extension webrtc denglisch',
        icon: ArrowRight,
        run: () => onJumpToSection('project-card-live-interpreter'),
      },
      {
        id: 'jump-rag',
        group: 'navigate',
        label: 'Project · RAG Lab + MCP Stack (MRR 0.89)',
        labelDe: 'Projekt · RAG Lab + MCP-Stack (MRR 0.89)',
        hint: 'Vector + MCP',
        hintDe: 'Vektor + MCP',
        keywords: 'rag lab qdrant pgvector mcp cross encoder rerank eval',
        icon: ArrowRight,
        run: () => onJumpToSection('project-card-rag-lab'),
      },
      {
        id: 'jump-thesis',
        group: 'navigate',
        label: "Master's Thesis · <12 µs FPGA Network (TU Clausthal)",
        labelDe: 'Masterarbeit · <12 µs FPGA-Netzwerk (TU Clausthal)',
        hint: 'VHDL / Vivado',
        hintDe: 'VHDL / Vivado',
        keywords: 'master thesis zanderlink fpga vhdl vivado clausthal siemers',
        icon: ArrowRight,
        run: () => onJumpToSection('master-thesis'),
      },
      {
        id: 'jump-experience',
        group: 'navigate',
        label: 'Experience · WaDaCon GmbH & Track Record',
        labelDe: 'Berufserfahrung · WaDaCon GmbH & Werdegang',
        hint: '60% MTTR cut',
        hintDe: '60 % schnellere MTTR',
        keywords: 'experience work wadacon cogent grafana prometheus',
        icon: Briefcase,
        run: () => onJumpToSection('experience'),
      },
    ],
    [copiedId, isDe, onJumpToSection, onOpenBrief, onOpenChatbot, onOpenContact, onOpenResume],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.label} ${item.labelDe} ${item.hint} ${item.keywords}`.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const execute = (item: PaletteItem | undefined) => {
    if (!item) return;
    playTactileClick();
    item.run();
    if (!item.keepOpen) onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      execute(filtered[activeIndex]);
    }
  };

  const renderGroup = (group: 'reach' | 'navigate', heading: string) => {
    const groupItems = filtered.filter((i) => i.group === group);
    if (!groupItems.length) return null;
    return (
      <div className="py-1.5">
        <div className="px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-subtle">{heading}</div>
        {groupItems.map((item) => {
          const idx = filtered.findIndex((f) => f.id === item.id);
          const selected = idx === activeIndex;
          const Icon = item.icon;
          const isExternal = item.id.startsWith('open-');
          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => execute(item)}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-colors ${
                selected ? 'bg-accent/15 text-fg border border-accent/40' : 'text-muted hover:text-fg border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    selected ? 'bg-accent text-on-accent' : 'bg-surface-2 text-accent-fg'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="truncate font-medium">{isDe ? item.labelDe : item.label}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-subtle shrink-0">
                <span>{isDe ? item.hintDe : item.hint}</span>
                {isExternal && <ExternalLink className="w-3 h-3" aria-hidden="true" />}
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[120] bg-black/65 backdrop-blur-sm flex items-start justify-center pt-[10vh] px-4"
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={isDe ? 'Recruiter-Schnellzugriff' : 'Recruiter Quick Console'}
            initial={reduce ? false : { opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onKeyDown={handleKeyDown}
            className="w-full max-w-2xl rounded-2xl border border-line-strong bg-surface shadow-2xl overflow-hidden"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-line">
              <Search className="w-4 h-4 text-accent-fg shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isDe
                    ? 'Aktion wählen: Anruf, E-Mail, vCard, Lebenslauf, Projekt…'
                    : 'Type a command: book call, email, vCard, CV, Rail, RAG, thesis…'
                }
                aria-label={isDe ? 'Befehl suchen' : 'Search commands'}
                className="w-full bg-transparent text-sm sm:text-base text-fg placeholder:text-subtle focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-lg px-2 py-1 text-xs font-mono text-subtle hover:text-fg border border-line"
                aria-label={isDe ? 'Schließen' : 'Close'}
              >
                <X className="w-3.5 h-3.5 sm:hidden" />
                <span className="hidden sm:inline">ESC</span>
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted">
                  {isDe ? 'Keine passenden Aktionen gefunden.' : 'No matching commands.'}
                </div>
              ) : (
                <>
                  {renderGroup('reach', isDe ? 'Direktkontakt & Unterlagen' : 'Direct Reachability & Hiring Kit')}
                  {renderGroup('navigate', isDe ? 'Systeme & Nachweise' : 'Jump to Systems & Proof')}
                </>
              )}
            </div>

            {/* Footer hints */}
            <div className="px-4 py-2.5 border-t border-line bg-bg/60 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-subtle">
              <span className="inline-flex items-center gap-2">
                <Command className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
                <span>{isDe ? 'Recruiter-Konsole · Hamburg (Sofort verfügbar)' : 'Recruiter Console · Hamburg (Available Now)'}</span>
              </span>
              <span className="hidden sm:inline">↑↓ Navigate · ↵ Run · Esc Close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
