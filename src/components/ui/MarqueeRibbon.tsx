import React from 'react';
import { playTactileClick } from '../../services/soundFx';

interface MarqueeItem {
  label: string;
  targetId: string;
  color: string;
}

const DISCIPLINES: { en: MarqueeItem[]; de: MarqueeItem[] } = {
  en: [
    { label: 'SYSTEMS PLAYGROUND · LIVE ARCHITECTURE', targetId: 'cs-playground', color: 'var(--c-mlops)' },
    { label: 'LIGHTGBM QUANTILES · CONFORMAL FORECASTING', targetId: 'project-card-electricity-hours', color: 'var(--c-python)' },
    { label: 'RAG · QDRANT · CROSS-ENCODER (MRR 0.89)', targetId: 'project-card-rag-lab', color: 'var(--c-ml)' },
    { label: 'MCP SERVERS · AGENT SECURITY SANDBOX', targetId: 'project-card-warden', color: 'var(--c-tools)' },
    { label: 'VHDL · XILINX VIVADO · <12 µs FPGA', targetId: 'master-thesis', color: 'var(--c-data)' },
    { label: 'REDPANDA KAFKA · DBT · PREFECT', targetId: 'project-card-nf-batch-stream-pipeline', color: 'var(--c-api)' },
    { label: 'PROMETHEUS · GRAFANA · ALERTMANAGER', targetId: 'observability', color: 'var(--c-mlops)' },
  ],
  de: [
    { label: 'SYSTEMS PLAYGROUND · ARCHITEKTUR LIVE', targetId: 'cs-playground', color: 'var(--c-mlops)' },
    { label: 'LIGHTGBM-QUANTILE · KONFORME PROGNOSE', targetId: 'project-card-electricity-hours', color: 'var(--c-python)' },
    { label: 'RAG · QDRANT · CROSS-ENCODER (MRR 0.89)', targetId: 'project-card-rag-lab', color: 'var(--c-ml)' },
    { label: 'MCP-SERVER · AGENTEN-SICHERHEIT', targetId: 'project-card-warden', color: 'var(--c-tools)' },
    { label: 'VHDL · XILINX VIVADO · <12 µs FPGA', targetId: 'master-thesis', color: 'var(--c-data)' },
    { label: 'REDPANDA KAFKA · DBT · PREFECT', targetId: 'project-card-nf-batch-stream-pipeline', color: 'var(--c-api)' },
    { label: 'PROMETHEUS · GRAFANA · ALERTMANAGER', targetId: 'observability', color: 'var(--c-mlops)' },
  ],
};

const PROOFS: { en: MarqueeItem[]; de: MarqueeItem[] } = {
  en: [
    { label: '22,398 LIVE TRAINS TRACKED', targetId: 'project-card-nf-rail-delay-copilot', color: 'var(--c-data)' },
    { label: '−27% MAE OVER 112-DAY BACKTEST', targetId: 'project-card-electricity-hours', color: 'var(--c-mlops)' },
    { label: '0 DUPLICATES ON 1,729 STREAM MESSAGES', targetId: 'project-card-nf-batch-stream-pipeline', color: 'var(--c-api)' },
    { label: '26 UNTRUSTED SKILLS SCREENED', targetId: 'project-card-warden', color: 'var(--c-tools)' },
    { label: '1,086 FPGA NETS · 0 HARDWARE JITTER', targetId: 'master-thesis', color: 'var(--c-python)' },
    { label: 'EUR 4.06 SAVED PER 30 kWh CHARGE', targetId: 'project-card-electricity-hours', color: 'var(--c-ml)' },
  ],
  de: [
    { label: '22.398 ZÜGE LIVE VERFOLGT', targetId: 'project-card-nf-rail-delay-copilot', color: 'var(--c-data)' },
    { label: '−27 % MAE IM 112-TAGE-BACKTEST', targetId: 'project-card-electricity-hours', color: 'var(--c-mlops)' },
    { label: '0 DUPLIKATE BEI 1.729 STREAM-NACHRICHTEN', targetId: 'project-card-nf-batch-stream-pipeline', color: 'var(--c-api)' },
    { label: '26 UNSICHERE SKILLS GEPRÜFT', targetId: 'project-card-warden', color: 'var(--c-tools)' },
    { label: '1.086 FPGA-NETZE · 0 JITTER', targetId: 'master-thesis', color: 'var(--c-python)' },
    { label: '4,06 € ERSPARNIS PRO 30-kWh-LADUNG', targetId: 'project-card-electricity-hours', color: 'var(--c-ml)' },
  ],
};

const jumpTo = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  playTactileClick();
  const header = document.querySelector('header');
  const offset = (header instanceof HTMLElement ? header.offsetHeight : 80) + 12;
  window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset), behavior: 'smooth' });
};

/** Dual-track kinetic CS discipline & verified-metrics ticker (pauses on hover/focus). */
export const MarqueeRibbon: React.FC<{ language?: 'en' | 'de' }> = ({ language = 'en' }) => {
  const top = DISCIPLINES[language];
  const bottom = PROOFS[language];

  const renderTrack = (items: MarqueeItem[], direction: 'left' | 'right', keyPrefix: string) => (
    <div className="jd-marquee-wrap py-2">
      <div className={`jd-marquee-track jd-marquee-track--${direction} gap-3`}>
        {[0, 1].map((dup) => (
          <div key={`${keyPrefix}-${dup}`} className="flex shrink-0 items-center gap-3 pr-3" aria-hidden={dup === 1}>
            {items.map((item, idx) => (
              <button
                key={`${keyPrefix}-${dup}-${idx}`}
                type="button"
                tabIndex={dup === 1 ? -1 : 0}
                onClick={() => jumpTo(item.targetId)}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3.5 py-1.5 text-xs font-mono font-semibold text-fg hover:border-accent/70 hover:text-accent-fg transition-colors whitespace-nowrap"
              >
                <span className="h-2 w-2 rounded-full shrink-0" style={{ background: item.color }} aria-hidden="true" />
                {item.label}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div aria-label={language === 'de' ? 'Kompetenzen und Kennzahlen' : 'CS stack and verified metrics'} className="relative z-[2] border-y border-line/70 bg-surface/40 backdrop-blur-sm py-2">
      {renderTrack(top, 'left', 'top')}
      {renderTrack(bottom, 'right', 'bot')}
    </div>
  );
};
