import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PERSONAL_INFO } from '../data/portfolioData';
import { TRANSLATIONS } from '../data/translations';
import { SERVICES } from '../data/missionControl';
import { InteractiveMeshCanvas } from './graphics/InteractiveMeshCanvas';
import { CountUp } from './ui/CountUp';
import { DeskShowcase } from './desk3d/DeskShowcase';
import { playTactileClick } from '../services/soundFx';
import { copyText, scrollToSectionId, useTransientKey } from '../services/clientUtils';
import { downloadVCard } from '../services/contactActions';
import { ArrowRight, Check, Copy, Cpu, Download, Github, GraduationCap, Linkedin, Mail, MapPin, Phone, Terminal, UserPlus } from 'lucide-react';

interface HeroProps {
  onOpenContact: () => void;
  onOpenResume?: () => void;
  onOpenPalette?: () => void;
  language?: 'en' | 'de';
}

// Roles cycled under the name (typewriter): target AI roles first, then roles held before
// (backed by the Experience section: WaDaCon, Cogent Networks, Netidentity, Avast)
const ROLES = {
  en: [
    'AI Engineer', 'Forward Deployed Engineer', 'Agentic AI Engineer', 'LLM & RAG Engineer', 'MLOps Engineer', 'Data & ML Engineer',
    'IT Specialist', 'Observability & SRE Engineer', 'Software Developer', 'Data Analyst',
    'IT Support & Network Engineer',
  ],
  de: [
    'KI-Ingenieur', 'Forward Deployed Engineer', 'Agentic-AI-Engineer', 'LLM- & RAG-Engineer', 'MLOps-Engineer', 'Data- & ML-Engineer',
    'IT-Spezialist', 'Observability- & SRE-Engineer', 'Softwareentwickler', 'Datenanalyst',
    'IT-Support- & Netzwerk-Engineer',
  ],
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};
const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.2, 0.7, 0.2, 1] as const } },
};

/** Smooth-scroll to a section, accounting for the sticky header height. */
const scrollToSection = (e: React.MouseEvent, id: string) => {
  if (scrollToSectionId(id, 8)) {
    e.preventDefault();
    playTactileClick();
  }
};

/** Decorative aurora ribbons behind the hero (CSS drift, static under reduced motion). */
const HeroAurora: React.FC = () => (
  <svg
    className="hero-aurora pointer-events-none absolute inset-0 w-full h-full"
    viewBox="0 0 1440 760"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="hero-aurora-a" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f2a541" />
        <stop offset="35%" stopColor="#fb7185" />
        <stop offset="70%" stopColor="#a78bfa" />
        <stop offset="100%" stopColor="#38bdf8" />
      </linearGradient>
      <linearGradient id="hero-aurora-b" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="50%" stopColor="#2dd4bf" />
        <stop offset="100%" stopColor="#a78bfa" />
      </linearGradient>
      <filter id="hero-aurora-blur" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="28" />
      </filter>
    </defs>
    <g filter="url(#hero-aurora-blur)" opacity="0.22">
      <path className="ribbon-a" d="M760 -40 C 980 120, 1120 40, 1500 220 L 1500 380 C 1180 230, 1000 330, 760 150 Z" fill="url(#hero-aurora-a)" />
      <path className="ribbon-b" d="M900 520 C 1080 420, 1260 520, 1500 430 L 1500 600 C 1270 690, 1080 580, 900 660 Z" fill="url(#hero-aurora-b)" />
    </g>
    <g fill="none" strokeLinecap="round" opacity="0.5">
      <path className="ribbon-c" d="M640 60 C 860 160, 1040 40, 1240 140 S 1460 120, 1520 60" stroke="url(#hero-aurora-a)" strokeWidth="1.5" />
      <path className="ribbon-a" d="M700 120 C 900 230, 1080 110, 1280 210 S 1480 190, 1540 130" stroke="url(#hero-aurora-a)" strokeWidth="1" opacity="0.7" />
      <path className="ribbon-b" d="M-40 700 C 220 600, 420 720, 700 640" stroke="url(#hero-aurora-b)" strokeWidth="1.25" opacity="0.6" />
    </g>
  </svg>
);

export const Hero: React.FC<HeroProps> = ({ onOpenContact, onOpenResume, onOpenPalette, language = 'en' }) => {
  const isDe = language === 'de';
  const t = TRANSLATIONS[language].hero;
  const reduce = useReducedMotion();
  const roles = ROLES[language];
  const systemCount = SERVICES.length;
  const [copiedHero, triggerHeroCopy] = useTransientKey<'email' | 'phone' | 'vcard'>(1800);

  const handleHeroCopy = async (value: string, key: 'email' | 'phone') => {
    playTactileClick();
    if (await copyText(value)) triggerHeroCopy(key);
  };

  // Typewriter; under reduced motion the role simply changes every few seconds
  const [roleIdx, setRoleIdx] = useState(0);
  const [typed, setTyped] = useState(reduce ? roles[0] : '');
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const cur = roles[roleIdx % roles.length];
    if (reduce) {
      setTyped(cur);
      const id = setTimeout(() => setRoleIdx((i) => (i + 1) % roles.length), 3500);
      return () => clearTimeout(id);
    }
    const id = setTimeout(
      () => {
        if (!deleting) {
          setTyped(cur.substring(0, typed.length + 1));
          if (typed.length + 1 === cur.length) setTimeout(() => setDeleting(true), 2200);
        } else {
          setTyped(cur.substring(0, typed.length - 1));
          if (typed.length <= 1) {
            setDeleting(false);
            setRoleIdx((i) => (i + 1) % roles.length);
          }
        }
      },
      deleting ? 35 : 70,
    );
    return () => clearTimeout(id);
  }, [typed, deleting, roleIdx, reduce, roles]);

  const facts = [
    {
      color: 'var(--c-python)',
      value: <CountUp to={systemCount} />,
      label: isDe ? 'laufende Systeme' : 'systems I run',
      note: isDe ? 'Agenten, RAG, MLOps · siehe Mission Control' : 'agents, RAG, MLOps · see Mission Control',
    },
    {
      color: 'var(--c-ml)',
      value: <span>0.852</span>,
      label: isDe ? 'RAG-Trefferquote' : 'RAG hit@1',
      note: isDe ? 'gemessen, nach Reranking' : 'measured, after reranking',
    },
    {
      color: 'var(--c-data)',
      value: <CountUp to={60} suffix="%" />,
      label: isDe ? 'schnellere Störungsbehebung' : 'faster incident response',
      note: 'Grafana + InfluxDB alerting',
    },
    {
      color: 'var(--c-api)',
      value: <span>MSc</span>,
      label: isDe ? 'Informatik' : 'Informatics',
      note: 'TU Clausthal',
    },
  ];

  return (
    <section id="hero" aria-labelledby="hero-title" className="relative overflow-hidden pt-10 pb-14 sm:pt-16 sm:pb-20">
      {/* Ambient network canvas (static under reduced motion) */}
      <InteractiveMeshCanvas />
      <HeroAurora />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] gap-10 lg:gap-14 items-center">
          {/* Message */}
          <motion.div variants={stagger} initial={reduce ? false : 'hidden'} animate="show" className="min-w-0">
            <motion.div variants={rise} className="flex flex-wrap items-center gap-3 mb-5">
              {/* Compact mobile octagon avatar so phones/tablets keep the visual signature */}
              <div className="lg:hidden relative p-[2px] aurora-ring jd-octagon-mask w-12 h-14 shrink-0 shadow-sm">
                <div className="w-full h-full overflow-hidden bg-surface jd-octagon-mask">
                  <img
                    src="./jeevan-dutta.jpg"
                    alt=""
                    width={48}
                    height={56}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-success/35 bg-success-soft px-3.5 py-1 text-sm font-semibold text-success shadow-xs">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                </span>
                {isDe ? 'Ab sofort verfügbar' : 'Available now'}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-line/80 jd-glass px-3 py-1 text-xs font-mono text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Hamburg · DACH · Remote
              </span>
            </motion.div>

            <motion.h1
              variants={rise}
              id="hero-title"
              className="font-display font-bold text-fg tracking-tight leading-[1.05] text-[2.75rem] sm:text-6xl lg:text-7xl"
            >
              <span className="relative inline-block">
                {PERSONAL_INFO.name}
                <span aria-hidden="true" className="jd-sweep absolute left-0 right-0 -bottom-1 h-1.5 rounded-full bg-aurora-x" />
              </span>
            </motion.h1>

            <motion.p variants={rise} className="mt-5 font-mono text-base sm:text-lg text-teal min-h-[1.75rem]" aria-live="off">
              <span className="jd-visually-hidden">{roles.join(', ')}</span>
              <span aria-hidden="true">
                {typed}
                <span className="ml-0.5 inline-block w-2 h-5 align-[-3px] bg-accent motion-safe:animate-pulse" />
              </span>
            </motion.p>

            <motion.p variants={rise} className="mt-4 text-lg sm:text-xl leading-relaxed text-muted max-w-2xl">
              {isDe
                ? 'Ich bringe KI vom echten Geschäftsproblem bis zum laufenden System: LLM-Agenten, RAG und ML-Pipelines, die getestet, überwacht und sicher sind. Mit M.Sc. in Informatik (TU Clausthal), abgeschlossenem neuefische Bootcamp für KI- & ML-Engineering (40 Projekte) und einem Hintergrund in Datenanalyse und IT-Engineering.'
                : 'I take AI from a real business problem to a system that runs: LLM agents, RAG and ML pipelines that are tested, monitored and secure. MSc in Informatics from TU Clausthal, a completed neuefische AI & ML Engineering bootcamp (40 projects), and a background in data analysis and IT engineering.'}
            </motion.p>

            <motion.p variants={rise} className="mt-3 flex items-center gap-2 text-base text-muted">
              <MapPin className="w-4 h-4 text-accent-fg shrink-0" aria-hidden="true" />
              <span>{isDe ? t.locationValue : PERSONAL_INFO.location}</span>
            </motion.p>

            <motion.div variants={rise} className="mt-8 flex flex-wrap gap-2.5">
              <a
                href="#neuefische-journey"
                id="hero-journey-btn"
                onClick={(e) => scrollToSection(e, 'neuefische-journey')}
                className="jd-btn jd-btn--primary jd-btn--lg !px-4 group w-full sm:w-auto shadow-md hover:shadow-lg transition-shadow whitespace-nowrap"
              >
                <GraduationCap className="w-5 h-5" aria-hidden="true" />
                {isDe ? 'Bootcamp-Projekte & Folien' : 'Bootcamp projects & slides'}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </a>
              <a
                href="#cs-playground"
                onClick={(e) => scrollToSection(e, 'cs-playground')}
                className="jd-btn jd-btn--secondary jd-btn--lg !px-4 group flex-1 sm:flex-none whitespace-nowrap"
              >
                <Cpu className="w-4 h-4 text-accent-fg" aria-hidden="true" />
                {isDe ? 'Systeme-Playground' : 'Systems Playground'}
              </a>
              {onOpenResume && (
                <button type="button" id="hero-resume-btn" onClick={onOpenResume} className="jd-btn jd-btn--secondary jd-btn--lg !px-4 flex-1 sm:flex-none whitespace-nowrap">
                  <Download className="w-4 h-4" aria-hidden="true" />
                  {isDe ? 'Lebenslauf (PDF)' : 'Download CV'}
                </button>
              )}
              <button type="button" id="hero-contact-btn" onClick={onOpenContact} className="jd-btn jd-btn--ghost jd-btn--lg !px-3.5 flex-1 sm:flex-none whitespace-nowrap">
                <Mail className="w-4 h-4" aria-hidden="true" />
                {isDe ? 'Kontakt' : 'Get in touch'}
              </button>
            </motion.div>

            {/* Direct Recruiter Reachability Bar (unified frosted command strip) */}
            <motion.div
              variants={rise}
              className="mt-5 inline-flex max-w-full flex-wrap items-center gap-1 rounded-2xl border border-line/80 jd-glass p-1.5 text-xs font-mono"
              aria-label={isDe ? 'Direkter Kontakt' : 'Direct recruiter reachability'}
            >
              <button
                type="button"
                onClick={() => handleHeroCopy(PERSONAL_INFO.email, 'email')}
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-muted hover:text-fg hover:bg-surface-2/80 transition-colors"
                aria-label={`Copy email ${PERSONAL_INFO.email}`}
              >
                {copiedHero === 'email' ? (
                  <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
                )}
                <span>{copiedHero === 'email' ? (isDe ? 'E-Mail kopiert' : 'Email copied') : PERSONAL_INFO.email}</span>
              </button>

              <button
                type="button"
                onClick={() => handleHeroCopy(PERSONAL_INFO.phone, 'phone')}
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-muted hover:text-fg hover:bg-surface-2/80 transition-colors"
                aria-label={`Copy phone ${PERSONAL_INFO.phone}`}
              >
                {copiedHero === 'phone' ? (
                  <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                ) : (
                  <Phone className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
                )}
                <span>{copiedHero === 'phone' ? (isDe ? 'Nummer kopiert' : 'Phone copied') : PERSONAL_INFO.phone}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playTactileClick();
                  downloadVCard();
                  triggerHeroCopy('vcard');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-muted hover:text-fg hover:bg-surface-2/80 transition-colors"
                aria-label={isDe ? 'Visitenkarte herunterladen' : 'Download contact vCard'}
              >
                {copiedHero === 'vcard' ? (
                  <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                ) : (
                  <UserPlus className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
                )}
                <span>{copiedHero === 'vcard' ? '.vcf saved' : 'vCard (.vcf)'}</span>
              </button>

              <a
                href={PERSONAL_INFO.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-muted hover:text-fg hover:bg-surface-2/80 transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
                <span>LinkedIn</span>
              </a>

              <a
                href={PERSONAL_INFO.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-muted hover:text-fg hover:bg-surface-2/80 transition-colors"
              >
                <Github className="w-3.5 h-3.5 text-fg" aria-hidden="true" />
                <span>GitHub</span>
              </a>

              {onOpenPalette && (
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick();
                    onOpenPalette();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-accent/45 bg-accent-soft/75 hover:bg-accent-soft px-2.5 py-1.5 text-accent-fg transition-colors"
                  aria-label={isDe ? 'Recruiter-Konsole öffnen (Strg+K)' : 'Open Recruiter Quick Console (Ctrl+K)'}
                >
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isDe ? 'Konsole' : 'Console'}</span>
                  <kbd className="rounded border border-accent/40 px-1 text-[10px]">⌘K</kbd>
                </button>
              )}
            </motion.div>

            {/* Headline facts */}
            <motion.dl variants={rise} className="mt-9 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
              {facts.map((f) => (
                <div
                  key={f.label}
                  className="group min-w-0 rounded-2xl border border-transparent hover:border-line/70 hover:bg-surface/65 p-3 -m-1 transition-all duration-200"
                >
                  <span
                    aria-hidden="true"
                    className="block h-1 w-10 group-hover:w-16 rounded-full mb-3 transition-[width] duration-300"
                    style={{ background: f.color, boxShadow: `0 0 12px color-mix(in srgb, ${f.color} 45%, transparent)` }}
                  />
                  <dt className="sr-only">{f.label}</dt>
                  <dd className="font-display font-bold text-3xl sm:text-4xl text-fg tabular-nums leading-none">{f.value}</dd>
                  <dd className="mt-2 text-sm font-semibold text-fg">{f.label}</dd>
                  <dd className="text-[13px] text-subtle leading-snug">{f.note}</dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>

          {/* Portrait (desktop): octagon geometric mask, halftone drift & floating proof stickers */}
          <motion.div
            className="hidden lg:block"
            initial={reduce ? false : { opacity: 0, scale: 0.94, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1], delay: 0.15 }}
          >
            <div className="relative p-3">
              <div
                aria-hidden="true"
                className="absolute -inset-6 rounded-[2.5rem] jd-halftone-drift opacity-75 pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute -inset-8 rounded-[2.25rem] bg-[radial-gradient(circle_at_25%_15%,var(--c-mlops),transparent_55%),radial-gradient(circle_at_85%_40%,var(--c-ml),transparent_55%),radial-gradient(circle_at_30%_95%,var(--c-api),transparent_55%),radial-gradient(circle_at_90%_95%,var(--c-python),transparent_50%)] opacity-35 blur-2xl motion-safe:animate-[auroraDrift_18s_ease-in-out_infinite_alternate]"
              />
              <motion.div
                whileHover={reduce ? undefined : { y: -6, rotate: 0.8 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="relative p-[3px] aurora-ring jd-octagon-mask shadow-[var(--jd-shadow-3)]"
              >
                <div className="relative overflow-hidden bg-surface jd-octagon-mask">
                  <img
                    src="./jeevan-dutta.jpg"
                    alt={`${PERSONAL_INFO.name}, portrait`}
                    width={340}
                    height={400}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full aspect-[17/20] object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[rgb(15_27_45/0.88)] to-transparent">
                    <p className="text-sm font-semibold text-white">{isDe ? 'MSc Informatik · KI & Systeme' : 'MSc Informatics · AI & Systems'}</p>
                    <p className="text-[13px] text-white/85">AI, ML, RAG, MLOps &amp; SE</p>
                  </div>
                </div>
              </motion.div>

              {/* Floating tactile CS stickers */}
              <button
                type="button"
                onClick={(e) => scrollToSection(e, 'master-thesis')}
                style={{ '--st-rot': '-3deg', '--st-dur': '4.6s' } as React.CSSProperties}
                className="jd-sticker absolute -top-2 -left-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface/95 px-3 py-1.5 text-xs font-mono font-bold text-fg shadow-md backdrop-blur-sm"
              >
                <span className="h-2 w-2 rounded-full" style={{ background: 'var(--c-data)' }} aria-hidden="true" />
                &lt;12µs FPGA
              </button>
              <button
                type="button"
                onClick={(e) => scrollToSection(e, 'project-card-rag-lab')}
                style={{ '--st-rot': '3deg', '--st-dur': '5.4s' } as React.CSSProperties}
                className="jd-sticker absolute top-14 -right-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface/95 px-3 py-1.5 text-xs font-mono font-bold text-fg shadow-md backdrop-blur-sm"
              >
                <span className="h-2 w-2 rounded-full" style={{ background: 'var(--c-ml)' }} aria-hidden="true" />
                RAG hit@1 0.852
              </button>
              <button
                type="button"
                onClick={(e) => scrollToSection(e, 'project-card-electricity-hours')}
                style={{ '--st-rot': '2deg', '--st-dur': '5.8s' } as React.CSSProperties}
                className="jd-sticker absolute bottom-28 -left-7 z-20 inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface/95 px-3 py-1.5 text-xs font-mono font-bold text-fg shadow-md backdrop-blur-sm"
              >
                <span className="h-2 w-2 rounded-full" style={{ background: 'var(--c-mlops)' }} aria-hidden="true" />
                −27% Spot MAE
              </button>
              <button
                type="button"
                onClick={(e) => scrollToSection(e, 'cs-playground')}
                style={{ '--st-rot': '-2deg', '--st-dur': '4.9s' } as React.CSSProperties}
                className="jd-sticker absolute -bottom-2 -right-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-accent/60 bg-accent-soft px-3 py-1.5 text-xs font-mono font-bold text-accent-fg shadow-md backdrop-blur-sm"
              >
                <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                {isDe ? 'Live-Architektur' : 'Interactive Stack'}
              </button>
            </div>
          </motion.div>
        </div>

        {/* Rotatable 3D desk scene: its three.js chunk loads lazily when scrolled near */}
        <DeskShowcase language={language} />
      </div>
    </section>
  );
};
