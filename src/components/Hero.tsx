import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PERSONAL_INFO } from '../data/portfolioData';
import { TRANSLATIONS } from '../data/translations';
import { SERVICES } from '../data/missionControl';
import { InteractiveMeshCanvas } from './graphics/InteractiveMeshCanvas';
import { CountUp } from './ui/CountUp';
import { useBentoGlow } from './ui/useBentoGlow';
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
  const bentoRef = useBentoGlow<HTMLDivElement>();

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
      value: <CountUp to={0.852} decimals={3} />,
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

  const contactBtn =
    'inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 min-h-10 text-muted hover:text-fg hover:bg-surface-2/80 transition-colors';

  // Proof links: each jumps to the section that backs the number
  const proofs = [
    { id: 'master-thesis', color: 'var(--c-data)', label: '<12 µs FPGA', note: isDe ? 'Masterarbeit' : 'Master thesis' },
    { id: 'project-card-rag-lab', color: 'var(--c-ml)', label: 'RAG hit@1 0.852', note: 'RAG Lab' },
    { id: 'project-card-electricity-hours', color: 'var(--c-mlops)', label: isDe ? 'Preisfehler −26,1 %' : 'Price MAE −26.1 %', note: isDe ? 'vs. bester Baseline' : 'vs best baseline' },
    { id: 'cs-playground', color: 'var(--c-api)', label: isDe ? 'Live-Architektur' : 'Interactive stack', note: 'Playground' },
  ];

  return (
    <section id="hero" aria-labelledby="hero-title" className="relative overflow-hidden pt-8 pb-14 sm:pt-12 sm:pb-20">
      {/* Ambient network canvas and soft glows behind the tiles (static under reduced motion) */}
      <InteractiveMeshCanvas />
      <div className="pro-mesh" aria-hidden="true">
        <span />
        <span />
        <span />
        <div className="pro-mesh__grid" />
      </div>
      <HeroAurora />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div ref={bentoRef} variants={stagger} initial={reduce ? false : 'hidden'} animate="show" className="bento">
          {/* 1 · Message: who I am and the main actions */}
          <motion.div variants={rise} className="bento-tile col-span-2 lg:col-span-3 lg:row-span-2 flex flex-col justify-center sm:!p-8 lg:!p-10">
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <div className="lg:hidden relative p-[2px] aurora-ring jd-octagon-mask w-12 h-14 shrink-0 shadow-sm">
                <div className="w-full h-full overflow-hidden bg-surface jd-octagon-mask">
                  <img src="./jeevan-dutta.jpg" alt="" width={48} height={56} className="w-full h-full object-cover object-top" />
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
            </div>

            <h1 id="hero-title" className="font-display font-bold text-fg tracking-tight leading-[1.05] text-[2.6rem] sm:text-6xl lg:text-7xl">
              <span className="relative inline-block">
                {PERSONAL_INFO.name}
                <span aria-hidden="true" className="jd-sweep absolute left-0 right-0 -bottom-1 h-1.5 rounded-full bg-aurora-x" />
              </span>
            </h1>

            <p className="mt-5 font-mono text-base sm:text-lg text-teal min-h-[1.75rem]" aria-live="off">
              <span className="jd-visually-hidden">{roles.join(', ')}</span>
              <span aria-hidden="true">
                {typed}
                <span className="ml-0.5 inline-block w-2 h-5 align-[-3px] bg-accent motion-safe:animate-pulse" />
              </span>
            </p>

            <p className="mt-4 text-lg leading-relaxed text-muted max-w-2xl">
              {isDe
                ? 'Ich bringe KI vom echten Geschäftsproblem bis zum laufenden System: LLM-Agenten, RAG und ML-Pipelines, die getestet, überwacht und sicher sind. Mit M.Sc. in Informatik (TU Clausthal), abgeschlossenem neuefische Bootcamp für KI- & ML-Engineering (40 Projekte) und einem Hintergrund in Datenanalyse und IT-Engineering.'
                : 'I take AI from a real business problem to a system that runs: LLM agents, RAG and ML pipelines that are tested, monitored and secure. MSc in Informatics from TU Clausthal, a completed neuefische AI & ML Engineering bootcamp (40 projects), and a background in data analysis and IT engineering.'}
            </p>

            <p className="mt-3 flex items-center gap-2 text-base text-muted">
              <MapPin className="w-4 h-4 text-accent-fg shrink-0" aria-hidden="true" />
              <span>{isDe ? t.locationValue : PERSONAL_INFO.location}</span>
            </p>

            <div className="mt-7 flex flex-wrap gap-2.5">
              <a
                href="#neuefische-journey"
                id="hero-journey-btn"
                onClick={(e) => scrollToSection(e, 'neuefische-journey')}
                className="pro-btn min-h-12 px-5 text-base group w-full sm:w-auto whitespace-nowrap no-underline"
              >
                <GraduationCap className="w-5 h-5" aria-hidden="true" />
                {isDe ? 'Bootcamp-Projekte & Folien' : 'Bootcamp projects & slides'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              {onOpenResume && (
                <button type="button" id="hero-resume-btn" onClick={onOpenResume} className="pro-btn-soft min-h-12 px-4 text-base flex-1 sm:flex-none whitespace-nowrap">
                  <Download className="w-4 h-4" aria-hidden="true" />
                  {isDe ? 'Lebenslauf (PDF)' : 'Download CV'}
                </button>
              )}
              <button type="button" id="hero-contact-btn" onClick={onOpenContact} className="jd-btn jd-btn--ghost jd-btn--lg !px-4 !rounded-full flex-1 sm:flex-none whitespace-nowrap">
                <Mail className="w-4 h-4" aria-hidden="true" />
                {isDe ? 'Kontakt' : 'Get in touch'}
              </button>
            </div>
          </motion.div>

          {/* 2 · Portrait (desktop; phones show the small octagon in the message tile) */}
          <motion.div
            variants={rise}
            className="bento-tile hidden lg:flex lg:row-span-2 flex-col !p-3"
            style={{ '--tile-c': 'var(--c-api)' } as React.CSSProperties}
          >
            <div className="relative flex-1 min-h-0">
              <div aria-hidden="true" className="absolute -inset-2 rounded-[1.25rem] jd-halftone-drift opacity-60 pointer-events-none" />
              <motion.div
                whileHover={reduce ? undefined : { y: -4, rotate: 0.6 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="relative h-full p-[3px] aurora-ring jd-octagon-mask shadow-[var(--jd-shadow-3)]"
              >
                <div className="relative h-full overflow-hidden bg-surface jd-octagon-mask">
                  <img
                    src="./jeevan-dutta.jpg"
                    alt={`${PERSONAL_INFO.name}, portrait`}
                    width={340}
                    height={400}
                    fetchPriority="high"
                    decoding="async"
                    className="pro-portrait__img w-full h-full min-h-[20rem] object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[rgb(15_27_45/0.88)] to-transparent">
                    <p className="text-sm font-semibold text-white">{isDe ? 'MSc Informatik · KI & Systeme' : 'MSc Informatics · AI & Systems'}</p>
                    <p className="text-[13px] text-white/85">AI, ML, RAG, MLOps &amp; SE</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* 3-6 · Headline numbers that count up */}
          {facts.map((f) => (
            <motion.div
              key={f.label}
              variants={rise}
              className="bento-tile bento-kpi"
              style={{ '--tile-c': f.color } as React.CSSProperties}
            >
              <span className="bento-kpi__rule" aria-hidden="true" />
              <dl>
                <dt className="sr-only">{f.label}</dt>
                <dd className="font-display font-bold text-3xl sm:text-4xl text-fg tabular-nums leading-none">{f.value}</dd>
                <dd className="mt-2 text-sm font-semibold text-fg">{f.label}</dd>
                <dd className="mt-0.5 text-[13px] text-subtle leading-snug">{f.note}</dd>
              </dl>
            </motion.div>
          ))}

          {/* 7 · Reach me */}
          <motion.div
            variants={rise}
            className="bento-tile col-span-2"
            style={{ '--tile-c': 'var(--c-data)' } as React.CSSProperties}
          >
            <p className="bento-label mb-2"><span className="bento-label__dot" aria-hidden="true" />{isDe ? 'Direkter Kontakt' : 'Reach me'}</p>
            <div className="flex flex-wrap items-center gap-1 -mx-1 text-xs font-mono" aria-label={isDe ? 'Direkter Kontakt' : 'Direct recruiter reachability'}>
              <button type="button" onClick={() => handleHeroCopy(PERSONAL_INFO.email, 'email')} className={contactBtn} aria-label={`Copy email ${PERSONAL_INFO.email}`}>
                {copiedHero === 'email' ? <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />}
                <span>{copiedHero === 'email' ? (isDe ? 'E-Mail kopiert' : 'Email copied') : PERSONAL_INFO.email}</span>
              </button>
              <button type="button" onClick={() => handleHeroCopy(PERSONAL_INFO.phone, 'phone')} className={contactBtn} aria-label={`Copy phone ${PERSONAL_INFO.phone}`}>
                {copiedHero === 'phone' ? <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" /> : <Phone className="w-3.5 h-3.5 text-teal" aria-hidden="true" />}
                <span>{copiedHero === 'phone' ? (isDe ? 'Nummer kopiert' : 'Phone copied') : PERSONAL_INFO.phone}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playTactileClick();
                  downloadVCard();
                  triggerHeroCopy('vcard');
                }}
                className={contactBtn}
                aria-label={isDe ? 'Visitenkarte herunterladen' : 'Download contact vCard'}
              >
                {copiedHero === 'vcard' ? <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" /> : <UserPlus className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />}
                <span>{copiedHero === 'vcard' ? '.vcf saved' : 'vCard (.vcf)'}</span>
              </button>
              <a href={PERSONAL_INFO.linkedin} target="_blank" rel="noopener noreferrer" className={contactBtn}>
                <Linkedin className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
              <a href={PERSONAL_INFO.github} target="_blank" rel="noopener noreferrer" className={contactBtn}>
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-accent/45 bg-accent-soft/75 hover:bg-accent-soft px-2.5 py-2 min-h-10 text-accent-fg transition-colors"
                  aria-label={isDe ? 'Recruiter-Konsole öffnen (Strg+K)' : 'Open Recruiter Quick Console (Ctrl+K)'}
                >
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isDe ? 'Konsole' : 'Console'}</span>
                  <kbd className="rounded border border-accent/40 px-1 text-[10px]">⌘K</kbd>
                </button>
              )}
            </div>
          </motion.div>

          {/* 8 · Latest project */}
          <motion.div
            variants={rise}
            className="bento-tile col-span-2 lg:col-span-1"
            style={{ '--tile-c': 'var(--c-mlops)' } as React.CSSProperties}
          >
            <p className="bento-label mb-2"><span className="bento-label__dot" aria-hidden="true" />{isDe ? 'Neu' : 'Latest'}</p>
            <a
              href="#project-card-railplan-blood-rattle"
              onClick={(e) => scrollToSection(e, 'project-card-railplan-blood-rattle')}
              className="bento-link !items-start"
            >
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-fg leading-snug">railplan: Blood + Rattle</span>
                <span className="block mt-0.5 text-[13px] text-muted leading-snug">
                  {isDe ? 'Ein Bahn-Tool in zwei neuen Sprachen' : 'One rail tool in two new languages'}
                </span>
              </span>
              <ArrowRight className="bento-link__arrow w-4 h-4 shrink-0 mt-0.5 text-accent-fg" aria-hidden="true" />
            </a>
            <a href="#cs-playground" onClick={(e) => scrollToSection(e, 'cs-playground')} className="bento-link mt-1">
              <span className="inline-flex items-center gap-2 text-sm font-semibold">
                <Cpu className="w-4 h-4 text-accent-fg" aria-hidden="true" />
                {isDe ? 'Systeme-Playground' : 'Systems Playground'}
              </span>
              <ArrowRight className="bento-link__arrow w-4 h-4 shrink-0 text-accent-fg" aria-hidden="true" />
            </a>
          </motion.div>

          {/* 9 · Proof: each number links to what backs it */}
          <motion.div
            variants={rise}
            className="bento-tile col-span-2 lg:col-span-1"
            style={{ '--tile-c': 'var(--c-ml)' } as React.CSSProperties}
          >
            <p className="bento-label mb-1"><span className="bento-label__dot" aria-hidden="true" />{isDe ? 'Belegt' : 'Proof'}</p>
            <ul>
              {proofs.map((p) => (
                <li key={p.id}>
                  <a href={`#${p.id}`} onClick={(e) => scrollToSection(e, p.id)} className="bento-link !min-h-9 !py-1">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: p.color }} aria-hidden="true" />
                      <span className="font-mono text-xs font-semibold text-fg truncate">{p.label}</span>
                    </span>
                    <span className="text-[11px] text-subtle shrink-0">{p.note}</span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>

        {/* Rotatable 3D desk scene: its three.js chunk loads lazily when scrolled near */}
        <DeskShowcase language={language} />
      </div>
    </section>
  );
};
