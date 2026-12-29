import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Bot,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Github,
  Globe,
  Languages,
  Layers,
  Link2,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Terminal,
  UserPlus,
  Zap,
} from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { copyText, scrollToSectionId, useHamburgClock, useTransientKey } from '../services/clientUtils';
import { ContactPrefill, downloadVCard } from '../services/contactActions';
import { playTactileClick } from '../services/soundFx';
import { SpotlightCard } from './ui/SpotlightCard';

interface RecruiterFastTrackSectionProps {
  onOpenContact: (prefill?: ContactPrefill) => void;
  onOpenResume: () => void;
  onOpenBrief: () => void;
  onOpenChatbot: () => void;
  onOpenPalette: () => void;
  selectedTrack?: string;
  onSelectTrack?: (trackId: string) => void;
  /** Optional view-aware jump (the section lives in the Classic view, proofs often point at showcase cards). */
  onJumpToSection?: (id: string) => void;
  language?: 'en' | 'de';
}

interface RoleTrack {
  id: string;
  tab: string;
  tabDe: string;
  title: string;
  titleDe: string;
  accent: string;
  icon: typeof Bot;
  summary: string;
  summaryDe: string;
  proofs: { label: string; value: string; targetId: string }[];
  stack: string[];
  inviteMessage: string;
  inviteMessageDe: string;
}

const ROLE_TRACKS: RoleTrack[] = [
  {
    id: 'ai-agents',
    tab: 'AI & Agentic Systems',
    tabDe: 'KI & Agenten-Systeme',
    title: 'AI Engineer · Agentic Workflows, RAG & LLM Tooling',
    titleDe: 'KI-Ingenieur · Agentische Workflows, RAG & LLM-Tools',
    accent: 'var(--c-ml)',
    icon: Bot,
    summary:
      'Designs evaluated hybrid RAG pipelines, least-privilege multi-agent tool chains with fallback LLMs (Groq -> Gemini -> OpenRouter -> Ollama), and automated LLM security gates.',
    summaryDe:
      'Entwickelt evaluierte hybride RAG-Pipelines, Multi-Agenten-Systeme mit Least-Privilege-Rechten, Fallback-Ketten und automatisierten LLM-Security-Gates.',
    proofs: [
      { label: 'RAG Lab (Hybrid BM25 + Rerank)', value: 'hit@1 0.852 · MRR@5 0.89', targetId: 'project-card-rag-lab' },
      { label: 'Warden Agent Hub', value: '31 MCP tools · 26 skills judged', targetId: 'project-card-warden' },
      { label: 'Bae Multi-Agent Assistant', value: '2,000+ tests · offline Ollama', targetId: 'project-card-bae-assistant' },
    ],
    stack: ['Python', 'Qdrant', 'pgvector', 'FastAPI', 'MCP', 'LangChain', 'Cross-Encoder', 'Ollama'],
    inviteMessage:
      'Hi Jeevan, we are hiring for an AI / Agentic Systems Engineer role and were impressed by your RAG Lab (MRR 0.89), Warden MCP hub, and Bae assistant. Would you be available for a quick intro call this week?',
    inviteMessageDe:
      'Hallo Jeevan, wir suchen eine Verstärkung im Bereich AI / Agentic Systems und fanden dein RAG Lab (MRR 0,89), Warden und Bae sehr überzeugend. Hättest du diese Woche Zeit für ein kurzes Kennenlerngespräch?',
  },
  {
    id: 'mlops-data',
    tab: 'MLOps & Data Platforms',
    tabDe: 'MLOps & Datenplattformen',
    title: 'MLOps / Data & ML Engineer · Forecasting, Drift & Orchestration',
    titleDe: 'MLOps / Data & ML Engineer · Prognosen, Drift & Orchestrierung',
    accent: 'var(--c-mlops)',
    icon: Layers,
    summary:
      'Ships leak-free quantile models, conformal prediction intervals, rolling backtest gates in MLflow, dbt data tests, Prefect orchestration, and Prometheus drift alerting.',
    summaryDe:
      'Liefert Quantil-Modelle ohne Look-Ahead, konforme Konfidenzintervalle, MLflow-Champion-Gates, dbt-Tests, Prefect-Orchestrierung und Prometheus-Drift-Alarme.',
    proofs: [
      { label: 'Electricity & Fuel Forecasting', value: '−27% MAE · 64 CI tests', targetId: 'project-card-electricity-hours' },
      { label: 'Rail Delay Copilot', value: '146k trips · p10–p90 · dbt 39 checks', targetId: 'project-card-rail-delay-copilot' },
      { label: 'Batch & Stream Taxi Pipeline', value: '0 duplicates on 1,729 stream msgs', targetId: 'project-card-nf-batch-stream-pipeline' },
    ],
    stack: ['LightGBM', 'MLflow', 'Prefect', 'dbt', 'Redpanda / Kafka', 'PostgreSQL', 'DuckDB', 'Docker'],
    inviteMessage:
      'Hi Jeevan, our team is looking for an MLOps / Data Engineer and loved the leak-free LightGBM forecasting, MLflow champion gating, and dbt pipelines in your Electricity & Rail projects. Let us connect for an intro call.',
    inviteMessageDe:
      'Hallo Jeevan, unser Team sucht einen MLOps- / Data-Engineer. Deine LightGBM-Prognosen mit MLflow-Gate und dbt-Pipelines im Strom- und Bahn-Projekt passen stark zu uns. Wann können wir telefonieren?',
  },
  {
    id: 'fde-fullstack',
    tab: 'Forward Deployed / Full-Stack',
    tabDe: 'Forward Deployed / Full-Stack',
    title: 'Forward Deployed & Applied AI Software Engineer',
    titleDe: 'Forward Deployed & Applied AI Software Engineer',
    accent: 'var(--c-python)',
    icon: Zap,
    summary:
      'Translates ambiguous domain problems into production end-to-end products: clean FastAPI backends, interactive React/TypeScript/d3/Leaflet UIs, and secure Docker deployments.',
    summaryDe:
      'Übersetzt reale Domänenprobleme direkt in lauffähige End-to-End-Systeme mit FastAPI-Backends, React/TypeScript/d3/Leaflet-UIs und sicheren Docker-Deployments.',
    proofs: [
      { label: 'Rail Delay Copilot Live UI', value: '22,398 live trains · 8,472 stations', targetId: 'project-card-rail-delay-copilot' },
      { label: 'Electricity & Fuel Assistant', value: '24h clock · EV/PV · Fuel tracker', targetId: 'project-card-electricity-hours' },
      { label: 'Live Interpreter (Teams & Chrome)', value: 'MV3 WebRTC · DE↔EN · Sie/Du gate', targetId: 'project-card-live-interpreter' },
    ],
    stack: ['TypeScript', 'React', 'FastAPI', 'Leaflet', 'd3', 'Tailwind CSS', 'PostgreSQL', 'GitHub Actions'],
    inviteMessage:
      'Hi Jeevan, we are hiring for a Forward Deployed / Applied AI Engineer role where end-to-end ownership from API to React UI matters. Would love to schedule a 15-minute chat.',
    inviteMessageDe:
      'Hallo Jeevan, für eine Rolle als Forward Deployed / Applied AI Engineer suchen wir End-to-End-Verantwortung von API bis React-UI. Hättest du Lust auf ein 15-minütiges Gespräch?',
  },
  {
    id: 'observability-systems',
    tab: 'Observability, SRE & Edge',
    tabDe: 'Observability, SRE & Edge',
    title: 'Observability, SRE & Embedded / Distributed Systems',
    titleDe: 'Observability-, SRE- & Embedded-/System-Ingenieur',
    accent: 'var(--c-data)',
    icon: Activity,
    summary:
      'Proven production track record at WaDaCon GmbH cutting incident resolution time by 60% with Grafana + InfluxDB alerting, zero-trust Teleport SSH, and deterministic MSc FPGA hardware design.',
    summaryDe:
      'Praxiserfahrung bei WaDaCon GmbH (−60 % MTTR mit Grafana/InfluxDB, Zero-Trust Teleport SSH) kombiniert mit deterministischem FPGA/VHDL-Systemdesign an der TU Clausthal.',
    proofs: [
      { label: 'WaDaCon GmbH Production Telemetry', value: '60% faster MTTR · Teleport SSH', targetId: 'experience' },
      { label: 'MSc Thesis (TU Clausthal)', value: '<12 µs reaction · 0 hardware jitter', targetId: 'master-thesis' },
      { label: 'Prometheus + Grafana Playbooks', value: 'Live alert runbooks across apps', targetId: 'observability' },
    ],
    stack: ['Prometheus', 'Grafana', 'InfluxDB', 'Teleport SSH', 'Linux', 'Docker', 'VHDL / FPGA', 'Alertmanager'],
    inviteMessage:
      'Hi Jeevan, your background at WaDaCon GmbH (60% faster MTTR with Grafana/InfluxDB) plus MSc Informatics systems work fits an Observability / Systems role we are hiring for. Open for a brief call?',
    inviteMessageDe:
      'Hallo Jeevan, deine Erfahrung bei WaDaCon GmbH (−60 % MTTR mit Grafana/InfluxDB) und dein M.Sc. Informatik passen hervorragend zu unserer Observability-/Systems-Stelle. Wollen wir kurz telefonieren?',
  },
];

const scrollTo = (id: string) => {
  if (scrollToSectionId(id, 10)) playTactileClick();
};

export const RecruiterFastTrackSection: React.FC<RecruiterFastTrackSectionProps> = ({
  onOpenContact,
  onOpenResume,
  onOpenBrief,
  onOpenChatbot,
  onOpenPalette,
  selectedTrack,
  onSelectTrack,
  onJumpToSection,
  language = 'en',
}) => {
  const isDe = language === 'de';
  const reduce = !!useReducedMotion();
  const [internalRole, setInternalRole] = useState<string>(ROLE_TRACKS[0].id);
  const selectedRole = selectedTrack && ROLE_TRACKS.some((r) => r.id === selectedTrack) ? selectedTrack : internalRole;
  const setSelectedRole = (id: string) => {
    setInternalRole(id);
    onSelectTrack?.(id);
  };
  const [copied, triggerCopied] = useTransientKey<'email' | 'phone' | 'link'>(2000);
  const [savedFlag, triggerSaved] = useTransientKey<'vcard'>(2200);
  const savedVcard = savedFlag === 'vcard';
  const hamburgClock = useHamburgClock(isDe);

  const role = ROLE_TRACKS.find((r) => r.id === selectedRole) ?? ROLE_TRACKS[0];
  const RoleIcon = role.icon;

  const handleCopy = async (text: string, type: 'email' | 'phone' | 'link') => {
    playTactileClick();
    if (await copyText(text)) triggerCopied(type);
  };

  const handleShareTrackLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('track', role.id);
    url.searchParams.set('lang', language);
    url.hash = 'recruiter-fast-track';
    void handleCopy(url.toString(), 'link');
  };

  const handleVCard = () => {
    playTactileClick();
    downloadVCard();
    triggerSaved('vcard');
  };

  return (
    <section
      id="recruiter-fast-track"
      aria-labelledby="recruiter-fast-track-title"
      className="py-16 sm:py-24 border-t border-line/80 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-accent-fg font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              {isDe ? 'Recruiter Fast-Track · Direkter Draht' : 'Recruiter Fast-Track · Zero-Friction Hiring'}
            </div>
            <h2 id="recruiter-fast-track-title" className="section-title text-3xl sm:text-5xl font-display font-bold text-fg">
              {isDe ? 'Rollen-Match & Direktkontakt in Sekunden' : 'Match a Role & Reach Jeevan in One Click'}
            </h2>
            <p className="section-lead text-muted text-base sm:text-lg mt-3 leading-relaxed">
              {isDe
                ? 'Wählen Sie Ihre Zielrolle für passende System-Nachweise, laden Sie die Visitenkarte (.vcf) herunter oder starten Sie direkt eine vorausgefüllte Einladung.'
                : 'Select the role you are hiring for to inspect matching production proofs, save contact details in one click, or launch a pre-filled interview invite.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            <button
              type="button"
              onClick={handleShareTrackLink}
              className="inline-flex items-center gap-2 rounded-xl border border-line-strong bg-surface px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-fg hover:border-accent/60 transition-colors"
              aria-label={isDe ? 'Link zu dieser Rolle kopieren' : 'Copy shareable link for this role'}
            >
              {copied === 'link' ? (
                <Check className="w-4 h-4 text-success" aria-hidden="true" />
              ) : (
                <Link2 className="w-4 h-4 text-teal" aria-hidden="true" />
              )}
              <span>{copied === 'link' ? (isDe ? 'Link kopiert' : 'Link copied') : (isDe ? 'Rollen-Link' : 'Share track')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTactileClick();
                onOpenPalette();
              }}
              className="inline-flex items-center gap-2.5 rounded-xl border border-line-strong bg-surface px-4 py-2.5 text-sm font-semibold text-fg hover:border-accent/60 transition-colors"
            >
              <Terminal className="w-4 h-4 text-accent-fg" aria-hidden="true" />
              <span>{isDe ? 'Recruiter-Konsole öffnen' : 'Open Quick Console'}</span>
              <kbd className="rounded-md border border-line bg-bg px-2 py-0.5 text-xs font-mono text-subtle">⌘K</kbd>
            </button>
          </div>
        </div>

        {/* Main 2-column Fast-Track grid */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-6 items-stretch">
          {/* Left: Animated Role-Fit Selector */}
          <SpotlightCard
            enableTilt
            spotlightColor={`color-mix(in srgb, ${role.accent} 18%, transparent)`}
            style={{ '--card-c': role.accent } as React.CSSProperties}
            className="accent-card rounded-2xl border border-line/80 p-5 sm:p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-5">
              {/* Role Track Pills with shared spring layoutId */}
              <div role="tablist" aria-label={isDe ? 'Zielrollen' : 'Target engineering tracks'} className="flex flex-wrap gap-2">
                {ROLE_TRACKS.map((track) => {
                  const active = track.id === selectedRole;
                  const TIcon = track.icon;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        playTactileClick();
                        setSelectedRole(track.id);
                      }}
                      className={`relative z-10 inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                        active ? 'text-fg' : 'text-muted hover:text-fg'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="fastTrackRoleTab"
                          className="absolute inset-0 rounded-xl bg-bg border shadow-sm -z-10"
                          style={{ borderColor: `color-mix(in srgb, ${track.accent} 55%, var(--jd-border))` }}
                          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 30 }}
                        />
                      )}
                      <TIcon className="w-3.5 h-3.5" style={{ color: track.accent }} aria-hidden="true" />
                      <span>{isDe ? track.tabDe : track.tab}</span>
                    </button>
                  );
                })}
              </div>

              {/* Animated Role Match Dossier */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={role.id}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-5"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-line bg-bg"
                      style={{ color: role.accent }}
                    >
                      <RoleIcon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-lg sm:text-xl text-fg leading-snug">
                        {isDe ? role.titleDe : role.title}
                      </h3>
                      <p className="text-sm text-muted mt-1 leading-relaxed">
                        {isDe ? role.summaryDe : role.summary}
                      </p>
                    </div>
                  </div>

                  {/* Verified proofs clickable cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {role.proofs.map((proof) => (
                      <motion.button
                        key={proof.label}
                        type="button"
                        whileHover={reduce ? undefined : { y: -3 }}
                        whileTap={reduce ? undefined : { scale: 0.985 }}
                        onClick={() => {
                          if (onJumpToSection) {
                            playTactileClick();
                            onJumpToSection(proof.targetId);
                          } else scrollTo(proof.targetId);
                        }}
                        className="group text-left rounded-xl border border-line/80 bg-bg/75 hover:border-accent/60 hover:shadow-md p-3.5 transition-all duration-200"
                      >
                        <div className="text-[11px] font-mono text-subtle flex items-center justify-between gap-1">
                          <span className="truncate">{proof.label}</span>
                          <ArrowRight className="w-3 h-3 shrink-0 opacity-60 group-hover:translate-x-1 transition-transform" style={{ color: role.accent }} aria-hidden="true" />
                        </div>
                        <div className="text-sm font-bold text-fg mt-1.5">{proof.value}</div>
                      </motion.button>
                    ))}
                  </div>

                  {/* Primary verified stack */}
                  <div className="flex flex-wrap gap-1.5">
                    {role.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-line bg-surface-2/80 px-2.5 py-1 text-xs font-mono text-fg"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom CTA bar for selected role */}
            <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-mono text-subtle">
                {isDe ? 'Öffnet vorausgefüllte Interview-Anfrage' : 'Pre-fills interview inquiry for this track'}
              </span>
              <button
                type="button"
                onClick={() => {
                  playTactileClick();
                  onOpenContact({
                    template: 'fulltime',
                    message: isDe ? role.inviteMessageDe : role.inviteMessage,
                  });
                }}
                className="jd-btn jd-btn--primary text-xs sm:text-sm px-4 py-2.5 group"
              >
                <CalendarClock className="w-4 h-4" aria-hidden="true" />
                {isDe ? 'Für diese Rolle einladen' : 'Invite for this role'}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
            </div>
          </SpotlightCard>

          {/* Right: Live Availability & 1-Click Reachability Console */}
          <div className="rounded-2xl border border-line-strong/80 jd-glass p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              {/* Availability status header */}
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-line">
                <div className="inline-flex items-center gap-2 rounded-full border border-success/35 bg-success-soft px-3 py-1 text-xs font-semibold text-success">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-60 motion-safe:animate-ping" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                  </span>
                  {isDe ? 'Sofort verfügbar · 0 Tage Kündigungsfrist' : 'Available Immediately · 0 Notice Period'}
                </div>
                {hamburgClock && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-muted">
                    <Clock className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
                    Hamburg {hamburgClock}
                  </span>
                )}
              </div>

              {/* Verification facts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="flex items-center gap-2 rounded-xl border border-line bg-bg/70 px-3 py-2.5 text-muted">
                  <MapPin className="w-3.5 h-3.5 text-accent-fg shrink-0" aria-hidden="true" />
                  <span>{isDe ? 'Hamburg · DACH · Remote / Hybrid' : 'Hamburg · Germany-wide · Remote'}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-line bg-bg/70 px-3 py-2.5 text-muted">
                  <Languages className="w-3.5 h-3.5 text-teal shrink-0" aria-hidden="true" />
                  <span>{isDe ? 'Englisch (fließend) · Deutsch B1' : 'English (Fluent) · German B1'}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-line bg-bg/70 px-3 py-2.5 text-muted">
                  <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" aria-hidden="true" />
                  <span>{isDe ? 'Arbeitserlaubnis Deutschland' : 'Full German Work Authorization'}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-line bg-bg/70 px-3 py-2.5 text-muted">
                  <Globe className="w-3.5 h-3.5 text-accent-fg shrink-0" aria-hidden="true" />
                  <span>{isDe ? 'Antwortzeit meist < 4 Std.' : 'Direct reply typically < 4 hrs'}</span>
                </div>
              </div>

              {/* 1-Click Direct Copy & Save Actions */}
              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-subtle">
                  {isDe ? 'Direktkontakt (1 Klick)' : 'Instant Contact Channels'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(PERSONAL_INFO.email, 'email')}
                    className="flex items-center justify-between gap-2 rounded-xl border border-line bg-bg hover:border-accent/60 px-3 py-2.5 text-xs font-mono text-fg transition-colors"
                    aria-label={`Copy email ${PERSONAL_INFO.email}`}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <Mail className="w-3.5 h-3.5 text-accent-fg shrink-0" aria-hidden="true" />
                      <span className="truncate">{PERSONAL_INFO.email}</span>
                    </span>
                    {copied === 'email' ? (
                      <Check className="w-3.5 h-3.5 text-success shrink-0" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-subtle shrink-0" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(PERSONAL_INFO.phone, 'phone')}
                    className="flex items-center justify-between gap-2 rounded-xl border border-line bg-bg hover:border-accent/60 px-3 py-2.5 text-xs font-mono text-fg transition-colors"
                    aria-label={`Copy phone ${PERSONAL_INFO.phone}`}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <Phone className="w-3.5 h-3.5 text-accent-fg shrink-0" aria-hidden="true" />
                      <span className="truncate">{PERSONAL_INFO.phone}</span>
                    </span>
                    {copied === 'phone' ? (
                      <Check className="w-3.5 h-3.5 text-success shrink-0" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-subtle shrink-0" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* Documents & Social Links */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleVCard}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-bg hover:border-accent/60 px-3 py-2 text-xs font-semibold text-fg transition-colors"
                  >
                    {savedVcard ? (
                      <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                    ) : (
                      <UserPlus className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
                    )}
                    <span>{savedVcard ? (isDe ? 'Gespeichert' : 'Saved .vcf') : 'vCard (.vcf)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playTactileClick();
                      onOpenResume();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-bg hover:border-accent/60 px-3 py-2 text-xs font-semibold text-fg transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
                    <span>{isDe ? 'CV (PDF)' : 'PDF CV'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playTactileClick();
                      onOpenBrief();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-bg hover:border-accent/60 px-3 py-2 text-xs font-semibold text-fg transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
                    <span>{isDe ? 'Kurzprofil' : '1-Page Brief'}</span>
                  </button>

                  <a
                    href={PERSONAL_INFO.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-bg hover:border-accent/60 px-3 py-2 text-xs font-semibold text-fg transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
                    <span>LinkedIn</span>
                    <ExternalLink className="w-3 h-3 text-subtle" aria-hidden="true" />
                  </a>

                  <a
                    href={PERSONAL_INFO.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-bg hover:border-accent/60 px-3 py-2 text-xs font-semibold text-fg transition-colors"
                  >
                    <Github className="w-3.5 h-3.5 text-fg" aria-hidden="true" />
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3 text-subtle" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      playTactileClick();
                      onOpenChatbot();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-bg hover:border-accent/60 px-3 py-2 text-xs font-semibold text-fg transition-colors"
                  >
                    <Bot className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
                    <span>{isDe ? 'KI-Q&A' : 'Ask Bot'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom instant intro call CTA */}
            <button
              type="button"
              onClick={() => {
                playTactileClick();
                onOpenContact({
                  template: 'fulltime',
                  message: isDe
                    ? 'Hallo Jeevan, wir würden dich gerne für ein 15-minütiges Kennenlerngespräch einladen. Wann passt es dir diese Woche?'
                    : 'Hi Jeevan, we would like to invite you for a 15-minute intro call. Which times work well for you this week?',
                });
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-accent/50 bg-accent-soft hover:bg-accent/20 px-4 py-3 text-sm font-bold text-accent-fg transition-colors"
            >
              <CalendarClock className="w-4 h-4" aria-hidden="true" />
              <span>{isDe ? '15-Min Kennenlerngespräch direkt anfragen' : 'Request 15-Min Intro Call'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
