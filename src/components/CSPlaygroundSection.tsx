import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { playTactileClick } from '../services/soundFx';
import { scrollToSectionId } from '../services/clientUtils';

interface PipelineStage {
  id: string;
  label: string;
  tech: string;
  metric: string;
  normalDetail: string;
  faultDetail: string;
}

interface SystemFlow {
  id: string;
  title: string;
  titleDe: string;
  subtitle: string;
  subtitleDe: string;
  accent: string;
  icon: typeof Zap;
  targetSection: string;
  faultLabel: string;
  faultLabelDe: string;
  faultOutcome: string;
  faultOutcomeDe: string;
  stages: PipelineStage[];
}

const SYSTEMS: SystemFlow[] = [
  {
    id: 'electricity',
    title: 'Energy Forecast & Fuel Agent',
    titleDe: 'Strom-Prognose & Tank-Agent',
    subtitle: 'Leak-free 10:00 LightGBM quantiles + MLflow champion gate + live fuel calibration',
    subtitleDe: '10:00-LightGBM-Quantile ohne Look-Ahead + MLflow-Gate + Live-Spritpreise',
    accent: 'var(--c-mlops)',
    icon: Zap,
    targetSection: 'project-card-electricity-hours',
    faultLabel: 'Simulate 2.7× Winter Price Spike',
    faultLabelDe: '2,7× Winter-Preisschock simulieren',
    faultOutcome:
      'PSI drift > 0.25 fires ElectricityFeatureDrift, conformal band widens to preserve 86% coverage, and MLflow champion gate blocks regressions before CURRENT flips.',
    faultOutcomeDe:
      'PSI-Drift > 0,25 meldet Regimewechsel, konformes Band hält 86 % Abdeckung und das MLflow-Gate verhindert schlechtere Retrains.',
    stages: [
      {
        id: 'ingest',
        label: 'Ingest & No-Lookahead',
        tech: 'Energy-Charts · Open-Meteo · Tankerkönig',
        metric: '35,232 load + wx rows',
        normalDetail: 'Day-before archived weather + day-ahead load forecasts collected before the 12:00 EPEX auction.',
        faultDetail: 'Sudden Dec cold snap detected in load_fc & d14_mean inputs before auction closes.',
      },
      {
        id: 'model',
        label: 'LightGBM Quantiles',
        tech: 'p10 / p50 / p90 + Conformal',
        metric: '47.08 vs 67.01 MAE',
        normalDetail: 'Predicts all 96 quarter-hour slots with calibrated 80% uncertainty bands (−29.7% winter MAE vs baseline).',
        faultDetail: 'Conformal calibration widens prediction intervals automatically to maintain 86% empirical coverage.',
      },
      {
        id: 'gate',
        label: 'MLflow Champion Gate',
        tech: 'Rolling 4-Week Backtest',
        metric: '64 CI tests · SQLite+PG',
        normalDetail: 'Compares challenger backtest MAE and coverage against CURRENT champion before promoting.',
        faultDetail: 'Challenger MAE regression rejected; active champion stays live with zero downtime.',
      },
      {
        id: 'serve',
        label: 'Tools, EV & Alerts',
        tech: 'FastAPI · Groq/Gemini · Prometheus',
        metric: 'Brand +9..+20 ct spread',
        normalDetail: 'Serves EV vs Super Plus breakeven, 365-day tariff simulator, PV scheduler & FuelTargetPriceHit alerts.',
        faultDetail: 'Prometheus exposes ehours_feature_psi & ehours_fuel_alert_active in real time.',
      },
    ],
  },
  {
    id: 'rag',
    title: 'Hybrid RAG + MCP Stack',
    titleDe: 'Hybrides RAG + MCP-Server',
    subtitle: 'BM25 + dense vectors fused by RRF, cross-encoder reranked, audited with token spend',
    subtitleDe: 'BM25 + Qdrant mit RRF, Cross-Encoder-Reranking und Token-Ledger',
    accent: 'var(--c-ml)',
    icon: Database,
    targetSection: 'project-card-rag-lab',
    faultLabel: 'Simulate Offline Cloud LLM',
    faultLabelDe: 'Cloud-LLM-Ausfall simulieren',
    faultOutcome:
      'Router fails over seamlessly from Claude/Gemini/Groq -> local Ollama CPU model while preserving citations and exact token accounting.',
    faultOutcomeDe:
      'Fallback schaltet nahtlos auf lokales Ollama um; Quellenbelege und Token-Tracking bleiben vollständig erhalten.',
    stages: [
      {
        id: 'chunk',
        label: 'Structure Chunking',
        tech: '54-Section Handbook · BPE',
        metric: 'Token inspector',
        normalDetail: 'Splits documents along headings while preserving section context for exact citations.',
        faultDetail: 'Token playground bounds chunk length strictly so local context windows never overflow.',
      },
      {
        id: 'retrieve',
        label: 'Hybrid Retrieval',
        tech: 'Qdrant + pgvector + BM25',
        metric: 'MRR@5 0.75 -> 0.89',
        normalDetail: 'Reciprocal Rank Fusion merges keyword precision with dense semantic recall across one backend interface.',
        faultDetail: 'Dual lexical + vector retrieval catches exact error codes even when phrasing shifts.',
      },
      {
        id: 'rerank',
        label: 'Cross-Encoder & Eval',
        tech: 'Golden Set · 54 Questions',
        metric: 'hit@1 0.852 measured',
        normalDetail: 'Cross-encoder re-scores top candidates and proves gains on the 54-question golden benchmark.',
        faultDetail: 'Low similarity threshold triggers query decomposition by the multi-step tool agent.',
      },
      {
        id: 'mcp',
        label: 'MCP + Token Ledger',
        tech: 'Streamable HTTP · LiteLLM · Ollama',
        metric: 'Spend per query',
        normalDetail: 'Exposes retrieval to external agents via MCP and logs input/output tokens and spend per response.',
        faultDetail: 'Cloud timeout triggers instant fallback to local Ollama endpoint with zero leaked data.',
      },
    ],
  },
  {
    id: 'warden',
    title: 'Least-Privilege Agent Hub',
    titleDe: 'Least-Privilege Agenten-Hub',
    subtitle: 'Regex + LLM security judge guarding 31 MCP tools & isolated project mirrors',
    subtitleDe: 'Regex- & LLM-Security-Judge schützt 31 MCP-Tools & isolierte Mirrors',
    accent: 'var(--c-tools)',
    icon: ShieldCheck,
    targetSection: 'project-card-warden',
    faultLabel: 'Inject Untrusted Skill Payload',
    faultLabelDe: 'Unsicheren Skill einschleusen',
    faultOutcome:
      'Regex scanner flags secret/network pattern, LLM-as-judge blocks admission, and strict read-only mirror guarantees .env stays unreachable.',
    faultOutcomeDe:
      'Regex-Scanner und LLM-Judge blockieren den Skill; der isolierte Mirror verhindert jeden .env-Zugriff.',
    stages: [
      {
        id: 'mirror',
        label: 'Filtered Mirror Sync',
        tech: 'network_mode: none · RO',
        metric: '.synced heartbeat 60s',
        normalDetail: 'Copies source repositories into a sanitized volume stripping .env, keys, and credentials.',
        faultDetail: 'Skill attempting to read host .env hits container boundary and sanitized git config.',
      },
      {
        id: 'scan',
        label: 'Static & Regex Screen',
        tech: 'gitleaks · AST Rules',
        metric: '26 skills screened',
        normalDetail: 'Every community skill is hashed (sha256) and statically scanned before execution.',
        faultDetail: 'Exfiltration command pattern matched and quarantined before any agent sees the tool.',
      },
      {
        id: 'judge',
        label: 'LLM Security Judge',
        tech: 'Groq -> Mistral -> Local',
        metric: '0 unadmitted skills',
        normalDetail: 'Reviews intent against capability policy before binding approvals to exact sha256 revisions.',
        faultDetail: 'Judge denies approval and logs the blocked attempt into the immutable JSONL audit trail.',
      },
      {
        id: 'exec',
        label: 'Audited MCP Execution',
        tech: '31 MCP Tools · CI Tested',
        metric: '95 Warden + 1,404 Bae tests',
        normalDetail: 'Agents execute strictly scoped read/branch operations with hourly automated repo health checks.',
        faultDetail: 'Supervisor alerts operator in Grafana/Alertmanager with zero secret exposure.',
      },
    ],
  },
  {
    id: 'fpga',
    title: 'ZanderLink 4-Node FPGA Bus',
    titleDe: 'ZanderLink 4-Knoten-FPGA-Bus',
    subtitle: 'Hard-real-time VHDL state machines over EIA-485 guaranteeing <12 µs PLC reaction',
    subtitleDe: 'Harte Echtzeit in VHDL über EIA-485 mit garantierter <12-µs-Reaktionszeit',
    accent: 'var(--c-data)',
    icon: Cpu,
    targetSection: 'master-thesis',
    faultLabel: 'Inject RS-485 XOR Bit Error',
    faultLabelDe: 'RS-485 Bitfehler injizieren',
    faultOutcome:
      'Hardware CRC-5 polynomial (x^4 + x) traps frame corruption on the active clock edge, trips format_error, and resets FSMs cleanly to SCAN without corrupting PLC outputs.',
    faultOutcomeDe:
      'Hardware-CRC-5 erkennt das Störbit taktgenau, aktiviert format_error und setzt die FSM sicher in SCAN zurück.',
    stages: [
      {
        id: 'clk',
        label: 'Synchronous Clock',
        tech: 'ZLINK_CLK · 16 Mbit/s',
        metric: '0 hardware jitter',
        normalDetail: 'Master derives shared CLK_485 bus timing eliminating asynchronous NIC queuing and switches.',
        faultDetail: 'Early or delayed start bit ("01") detected cleanly against synchronous rising edges.',
      },
      {
        id: 'fsm',
        label: 'Master & Slave FSM',
        tech: 'SCAN · TRANSMIT · RECEIVE',
        metric: '4 addresses (00..11)',
        normalDetail: 'Token-ordered serial slots (52 bits/station, 156 bits total) yield 9.75 µs bus roundtrip.',
        faultDetail: 'Malicious/early pulse aborts receive window and blocks invalid address latching.',
      },
      {
        id: 'crc',
        label: 'Hardware CRC-5 / CRC-8',
        tech: 'VHDL Parallel Logic',
        metric: '100% fault trapped',
        normalDetail: 'Checks terminal byte polynomial continuously as serial bits shift into CRC_received.',
        faultDetail: 'CRC mismatch raises error_packet, discards payload, and recovers to SCAN next cycle.',
      },
      {
        id: 'synth',
        label: 'Vivado FPGA Synthesis',
        tech: 'Xilinx xc7k70t · C5LUT',
        metric: '1,086 nets · <12 µs',
        normalDetail: 'Synthesizes cleanly across 8 clock regions (X0Y0–X1Y3) and RPM slice X38Y98 with 11.75 µs reaction.',
        faultDetail: 'Parallel FPGA safety interlock stays isolated and deterministic under bus noise.',
      },
    ],
  },
];

const jumpTo = (id: string) => {
  if (scrollToSectionId(id, 12)) playTactileClick();
};

/** Interactive Computer Science systems explorer with animated signal pulse & fault injection. */
export const CSPlaygroundSection: React.FC<{ language?: 'en' | 'de' }> = ({ language = 'en' }) => {
  const isDe = language === 'de';
  const reduce = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>(SYSTEMS[0].id);
  const [activeStage, setActiveStage] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(true);
  const [faultInjected, setFaultInjected] = useState<boolean>(false);

  const system = SYSTEMS.find((s) => s.id === selectedId) ?? SYSTEMS[0];

  useEffect(() => {
    if (!playing || reduce) return;
    const id = window.setInterval(() => {
      setActiveStage((prev) => (prev + 1) % system.stages.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [playing, reduce, system.stages.length, selectedId]);

  const handleSelectSystem = (id: string) => {
    playTactileClick();
    setSelectedId(id);
    setActiveStage(0);
    setFaultInjected(false);
    setPlaying(true);
  };

  const toggleFault = () => {
    playTactileClick();
    setFaultInjected((v) => !v);
    setActiveStage(faultInjected ? 0 : 2);
  };

  const ActiveIcon = system.icon;
  const stage = system.stages[activeStage] ?? system.stages[0];

  return (
    <section id="cs-playground" className="py-16 sm:py-24 border-t border-line/80 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-accent-fg font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              {isDe ? 'Interaktive CS-Architektur' : 'Interactive CS Systems Playground'}
            </div>
            <h2 className="section-title text-3xl sm:text-5xl font-display font-bold text-fg">
              {isDe ? 'Wie meine Systeme unter Last laufen' : 'Trace how my systems handle real data & faults'}
            </h2>
            <p className="section-lead text-muted text-sm sm:text-base mt-3 leading-relaxed">
              {isDe
                ? 'Wählen Sie ein System, klicken Sie auf eine Stufe oder injizieren Sie einen Störfall, um die Architektur im Ablauf zu sehen.'
                : 'Built for technical recruiters and engineering leads: pick any production pipeline, step through the data flow, or inject a live edge case.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playTactileClick();
                setPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-surface/80 px-3.5 py-2 text-xs font-mono font-semibold text-fg hover:border-accent/60 transition-colors"
            >
              <Activity className="w-3.5 h-3.5 text-accent-fg" aria-hidden="true" />
              {playing && !reduce ? (isDe ? 'Animation pausieren' : 'Pause trace') : (isDe ? 'Abspielen' : 'Auto-trace')}
            </button>
            <button
              type="button"
              onClick={toggleFault}
              aria-pressed={faultInjected}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-mono font-semibold transition-colors ${
                faultInjected
                  ? 'border-warning bg-warning-soft text-warning'
                  : 'border-line-strong bg-surface/80 text-fg hover:border-warning/70'
              }`}
            >
              {faultInjected ? <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> : <AlertTriangle className="w-3.5 h-3.5 text-warning" aria-hidden="true" />}
              {faultInjected ? (isDe ? 'Normalbetrieb' : 'Reset fault') : (isDe ? system.faultLabelDe : system.faultLabel)}
            </button>
          </div>
        </div>

        {/* System selector tabs */}
        <div role="tablist" aria-label={isDe ? 'System auswählen' : 'Select architecture'} className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {SYSTEMS.map((sys) => {
            const Icon = sys.icon;
            const active = sys.id === selectedId;
            return (
              <button
                key={sys.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectSystem(sys.id)}
                style={{ '--card-c': sys.accent } as React.CSSProperties}
                className={`relative text-left p-4 rounded-2xl border transition-all duration-200 ${
                  active
                    ? 'bg-surface border-accent/70 shadow-md'
                    : 'bg-surface/60 border-line hover:border-line-strong'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="csPlaygroundTab"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="absolute inset-x-4 top-0 h-[3px] rounded-full"
                    style={{ background: sys.accent }}
                  />
                )}
                <div className="flex items-center gap-2 mb-1.5">
                  <Icon className="w-4 h-4 shrink-0" style={{ color: sys.accent }} aria-hidden="true" />
                  <span className="text-sm font-bold text-fg truncate">{isDe ? sys.titleDe : sys.title}</span>
                </div>
                <p className="text-xs text-muted line-clamp-2">{isDe ? sys.subtitleDe : sys.subtitle}</p>
              </button>
            );
          })}
        </div>

        {/* Animated Interactive Topology Board */}
        <div className="rounded-2xl border border-line/80 jd-glass p-5 sm:p-7 space-y-6">
          {/* 4 Nodes connected with animated chromatic packet rail */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-11 left-[12%] right-[12%] h-[3px] rounded-full bg-line overflow-hidden"
            >
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: faultInjected ? 'var(--jd-warning)' : `linear-gradient(90deg, ${system.accent}, var(--c-api), var(--c-data))`,
                }}
                initial={false}
                animate={{ width: `${((activeStage + 1) / system.stages.length) * 100}%` }}
                transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 26 }}
              />
            </div>
            {!reduce && (
              <motion.div
                aria-hidden="true"
                key={`${selectedId}-${faultInjected}`}
                className="hidden md:block absolute top-[39px] h-3 w-3 rounded-full"
                style={{
                  background: faultInjected ? 'var(--jd-warning)' : system.accent,
                  boxShadow: `0 0 16px 2px ${faultInjected ? 'var(--jd-warning)' : system.accent}`,
                }}
                animate={{ left: ['12%', '37%', '62%', '88%'] }}
                transition={{ duration: 6.4, repeat: Infinity, ease: 'linear' }}
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative z-10">
              {system.stages.map((st, idx) => {
                const isSelected = idx === activeStage;
                return (
                  <motion.button
                    key={st.id}
                    type="button"
                    whileHover={reduce ? undefined : { y: -4 }}
                    whileTap={reduce ? undefined : { scale: 0.985 }}
                    onClick={() => {
                      playTactileClick();
                      setActiveStage(idx);
                      setPlaying(false);
                    }}
                    style={
                      isSelected
                        ? {
                            boxShadow: `0 12px 30px -12px color-mix(in srgb, ${faultInjected ? 'var(--jd-warning)' : system.accent} 48%, transparent)`,
                          }
                        : undefined
                    }
                    className={`text-left p-4 rounded-xl border transition-all duration-200 ${
                      isSelected
                        ? faultInjected
                          ? 'bg-bg border-warning'
                          : 'bg-bg border-accent/80'
                        : 'bg-bg/65 border-line hover:border-line-strong'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span
                        className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-mono font-bold"
                        style={{
                          background: isSelected ? (faultInjected ? 'var(--jd-warning)' : system.accent) : 'var(--jd-surface-2)',
                          color: isSelected ? '#0f1b2d' : 'var(--jd-text-muted)',
                        }}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-[11px] font-mono text-subtle truncate">{st.metric}</span>
                    </div>
                    <div className="text-sm font-bold text-fg">{st.label}</div>
                    <div className="text-xs font-mono text-muted mt-1 truncate">{st.tech}</div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Live Stage Inspector + Fault Recovery Readout */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedId}-${stage.id}-${faultInjected}`}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] gap-4 items-center rounded-xl border border-line bg-bg/80 p-4 sm:p-5"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <ActiveIcon className="w-4 h-4" style={{ color: faultInjected ? 'var(--jd-warning)' : system.accent }} aria-hidden="true" />
                  <span className="font-bold text-fg">
                    Stage {activeStage + 1}: {stage.label}
                  </span>
                  <span className="px-2 py-0.5 rounded-full border border-line bg-surface text-muted">{stage.tech}</span>
                  {faultInjected ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-warning-soft text-warning font-semibold">
                      <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                      {isDe ? 'Störfall aktiv' : 'Fault mode'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-soft text-success font-semibold">
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      {isDe ? 'Verifiziert' : 'Verified path'}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted leading-relaxed">
                  {faultInjected ? stage.faultDetail : stage.normalDetail}
                </p>
                {faultInjected && (
                  <p className="text-xs font-mono text-warning">
                    Recovery: {isDe ? system.faultOutcomeDe : system.faultOutcome}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {!playing && !reduce && (
                  <button
                    type="button"
                    onClick={() => setPlaying(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-fg hover:border-accent/60"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    {isDe ? 'Weiter' : 'Resume'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => jumpTo(system.targetSection)}
                  className="jd-btn jd-btn--primary text-xs px-4 py-2"
                >
                  {isDe ? 'Projekt & Kennzahlen ansehen' : 'Jump to project proof'}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
