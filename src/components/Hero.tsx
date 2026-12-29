import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PERSONAL_INFO } from '../data/portfolioData';
import { TRANSLATIONS } from '../data/translations';
import { SERVICES } from '../data/missionControl';
import { CountUp } from './ui/CountUp';
import { HalftoneGlobe } from './graphics/HalftoneGlobe';
import { PortraitTilt } from './ui/PortraitTilt';
import { DeskShowcase } from './desk3d/DeskShowcase';
import { playTactileClick } from '../services/soundFx';
import { copyText, scrollToSectionId, useTransientKey } from '../services/clientUtils';
import { downloadVCard } from '../services/contactActions';
import { ArrowRight, Check, Copy, Download, Github, GraduationCap, Linkedin, Mail, MapPin, Phone, Terminal, UserPlus } from 'lucide-react';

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

/** Drops around the portrait: position, size, drift and timing (CSS custom properties). */
const HERO_DROPS = [
  { left: '8%', top: '30%', '--s': '26px', '--x': '14px', '--y': '-22px', '--d': '9s' },
  { left: '4%', top: '62%', '--s': '14px', '--x': '-10px', '--y': '18px', '--d': '7s', '--delay': '-2s' },
  { left: '93%', top: '20%', '--s': '20px', '--x': '-12px', '--y': '20px', '--d': '10s', '--delay': '-4s' },
  { left: '96%', top: '58%', '--s': '30px', '--x': '10px', '--y': '-18px', '--d': '11s', '--delay': '-1s' },
  { left: '70%', top: '92%', '--s': '16px', '--x': '-16px', '--y': '-12px', '--d': '8s', '--delay': '-3s' },
  { left: '24%', top: '94%', '--s': '11px', '--x': '12px', '--y': '-10px', '--d': '6s', '--delay': '-5s' },
];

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
      note: isDe ? 'Agenten, RAG, MLOps' : 'agents, RAG, MLOps',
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

  return (
    <section id="hero" aria-labelledby="hero-title" className="jd-dark-panel hero-dark relative overflow-hidden pt-10 pb-14 sm:pt-14 sm:pb-20">
      <div className="hero-backdrop" aria-hidden="true" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:gap-14 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
          {/* Copy */}
          <motion.div variants={stagger} initial={reduce ? false : 'hidden'} animate="show" className="min-w-0">
            <motion.div variants={rise} className="flex flex-wrap items-center gap-3 mb-6">
              <img
                src="./jeevan-dutta.jpg"
                alt=""
                width={44}
                height={44}
                className="lg:hidden w-14 h-14 rounded-full object-cover object-top ring-2 ring-[var(--jd-teal)] shadow-[var(--jd-shadow-2)]"
              />
              <span className="inline-flex items-center gap-2 rounded-full border border-success/35 bg-success-soft px-3.5 py-1 text-sm font-semibold text-success">
                <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                {isDe ? 'Ab sofort verfügbar' : 'Available now'}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm text-muted">
                <MapPin className="w-4 h-4 text-accent-fg shrink-0" aria-hidden="true" />
                {isDe ? t.locationValue : PERSONAL_INFO.location}
              </span>
            </motion.div>

            <motion.h1 variants={rise} id="hero-title" className="font-display font-bold text-fg tracking-tight leading-[1.04] text-[2.6rem] sm:text-6xl xl:text-7xl">
              {PERSONAL_INFO.name}
            </motion.h1>

            <motion.p variants={rise} className="mt-4 font-mono text-base sm:text-lg text-teal min-h-[1.75rem]" aria-live="off">
              <span className="jd-visually-hidden">{roles.join(', ')}</span>
              <span aria-hidden="true">
                {typed}
                <span className="ml-0.5 inline-block w-2 h-5 align-[-3px] bg-accent motion-safe:animate-pulse" />
              </span>
            </motion.p>

            <motion.p variants={rise} className="mt-5 text-lg leading-relaxed text-muted max-w-xl">
              {isDe
                ? <>Ich bringe KI vom echten Geschäftsproblem bis zum laufenden System: <span className="blood-mark hero-mark">LLM-Agenten</span>, <span className="blood-mark hero-mark">RAG</span> und <span className="blood-mark hero-mark">ML-Pipelines</span>, die getestet, überwacht und sicher sind. M.Sc. Informatik (TU Clausthal), neuefische Bootcamp für KI- & ML-Engineering mit 40 Projekten.</>
                : <>I take AI from a real business problem to a system that runs: <span className="blood-mark hero-mark">LLM agents</span>, <span className="blood-mark hero-mark">RAG</span> and <span className="blood-mark hero-mark">ML pipelines</span> that are tested, monitored and secure. MSc in Informatics (TU Clausthal) and a neuefische AI & ML Engineering bootcamp with 40 projects.</>}
            </motion.p>

            <motion.div variants={rise} className="mt-4">
              <a href="#blood" onClick={(e) => scrollToSection(e, 'blood')} className="hero-blood-chip no-underline">
                <span className="hero-blood-chip__tag">BLOOD</span>
                {isDe ? 'Neue Sprache in vier Projekten · selbst ausprobieren' : 'New language in four projects · play with it'}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </motion.div>

            <motion.div variants={rise} className="mt-6 flex flex-wrap gap-2.5">
              <a
                href="#neuefische-journey"
                id="hero-journey-btn"
                onClick={(e) => scrollToSection(e, 'neuefische-journey')}
                className="pro-btn min-h-12 px-5 text-base group w-full sm:w-auto xl:w-auto whitespace-nowrap no-underline"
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
            </motion.div>

            <motion.div variants={rise} className="mt-5 flex flex-wrap items-center gap-1 -mx-2.5 text-xs font-mono" aria-label={isDe ? 'Direkter Kontakt' : 'Direct recruiter reachability'}>
              <button type="button" id="hero-contact-btn" onClick={onOpenContact} className={contactBtn}>
                <Mail className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
                <span>{isDe ? 'Kontakt' : 'Message me'}</span>
              </button>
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
                <span>{copiedHero === 'vcard' ? '.vcf saved' : 'vCard'}</span>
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
                  className={contactBtn}
                  aria-label={isDe ? 'Recruiter-Konsole öffnen (Strg+K)' : 'Open Recruiter Quick Console (Ctrl+K)'}
                >
                  <Terminal className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
                  <span>{isDe ? 'Konsole' : 'Console'}</span>
                  <kbd className="rounded border border-line-strong px-1 text-[10px]">⌘K</kbd>
                </button>
              )}
            </motion.div>

            <motion.dl variants={rise} className="hero-kpis mt-7">
              {facts.map((f) => (
                <div key={f.label} className="hero-kpi" style={{ '--kpi-c': f.color } as React.CSSProperties}>
                  <span className="hero-kpi__rule" aria-hidden="true" />
                  <dt className="sr-only">{f.label}</dt>
                  <dd className="font-display font-bold text-3xl text-fg tabular-nums leading-none">{f.value}</dd>
                  <dd className="mt-1.5 text-sm font-semibold text-fg">{f.label}</dd>
                  <dd className="mt-0.5 text-[13px] text-subtle leading-snug">{f.note}</dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>

          {/* Portrait in a gentle 3D tilt, with a halftone globe marking Hamburg behind it */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.2, 0.7, 0.2, 1] }}
            className="relative min-w-0 hidden lg:block"
          >
            <div className="hero-globe-wrap" aria-hidden="true">
              <HalftoneGlobe label="Hamburg" offset={30} />
            </div>
            <PortraitTilt
              alt={`${PERSONAL_INFO.name}, portrait`}
              title={isDe ? 'MSc Informatik · KI & Systeme' : 'MSc Informatics · AI & Systems'}
              subtitle="AI, ML, RAG, MLOps & SE"
            />
            {/* Glossy Blood drops drifting around the portrait (CSS only; still under reduced motion) */}
            <div className="hero-drops" aria-hidden="true">
              {HERO_DROPS.map((d, i) => (
                <span key={i} className="hero-drop" style={d as React.CSSProperties} />
              ))}
            </div>
          </motion.div>
        </div>

        {/* Rotatable 3D desk scene: its three.js chunk loads lazily when scrolled near */}
        <DeskShowcase language={language} />
      </div>
    </section>
  );
};
