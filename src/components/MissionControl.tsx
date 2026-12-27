import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FolderOpen, Github, X, Activity } from 'lucide-react';
import { MISSION_CONTROL_UPDATED, MISSION_STATS, SERVICES, type Service, type ServiceStatus } from '../data/missionControl';
import { PROJECTS_DATA } from '../data/portfolioData';
import { useModalA11y } from '../services/useModalA11y';
import { ui } from '../services/uiClasses';
import { Stagger, StaggerItem } from './ui/Reveal';

interface MissionControlProps {
  language?: 'en' | 'de';
}

const STATUS: Record<ServiceStatus, { en: string; de: string; cls: string; dot: string }> = {
  live: { en: 'live', de: 'live', cls: 'bg-success-soft text-success border-success/40', dot: 'bg-success' },
  demo: { en: 'demo', de: 'Demo', cls: 'bg-info-soft text-info border-info/40', dot: 'bg-info' },
  local: { en: 'local', de: 'lokal', cls: 'bg-teal-soft text-teal border-teal/40', dot: 'bg-teal' },
  'in-progress': { en: 'in progress', de: 'in Arbeit', cls: 'bg-warning-soft text-warning border-warning/40', dot: 'bg-warning' },
};

const STEPS: { key: keyof NonNullable<Service['caseFile']>; en: string; de: string }[] = [
  { key: 'problem', en: 'Problem', de: 'Problem' },
  { key: 'data', en: 'Data', de: 'Daten' },
  { key: 'approach', en: 'Approach', de: 'Ansatz' },
  { key: 'engineering', en: 'Engineering', de: 'Engineering' },
  { key: 'deployment', en: 'Deployment', de: 'Deployment' },
  { key: 'impact', en: 'Impact', de: 'Wirkung' },
];

const fmtDate = (iso: string, isDe: boolean) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(isDe ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const StatusChip: React.FC<{ status: ServiceStatus; isDe: boolean }> = ({ status, isDe }) => {
  const s = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide ${s.cls}`}>
      <span className={`mc-dot h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {isDe ? s.de : s.en}
    </span>
  );
};

const Actions: React.FC<{ s: Service; isDe: boolean; onOpen: (s: Service) => void }> = ({ s, isDe, onOpen }) => (
  <div className="flex flex-wrap items-center gap-2">
    {s.caseFile && (
      <button type="button" onClick={() => onOpen(s)} className={`${ui.btnSecondary} !px-3 !py-1.5 !text-xs`}>
        <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
        {isDe ? 'Fallakte' : 'Case file'}
        <span className="sr-only">: {s.name}</span>
      </button>
    )}
    {s.demoUrl && (
      <a href={s.demoUrl} target="_blank" rel="noopener noreferrer" className={`${ui.btnPrimary} !px-3 !py-1.5 !text-xs`}>
        {isDe ? 'Ausprobieren' : 'Try it'} <span aria-hidden="true">▸</span>
        <span className="sr-only">: {s.name} ({isDe ? 'öffnet in neuem Tab' : 'opens in a new tab'})</span>
      </a>
    )}
    {s.repoUrl && (
      <a href={s.repoUrl} target="_blank" rel="noopener noreferrer" className={ui.iconBtn} aria-label={`${s.name} on GitHub`}>
        <Github className="h-4 w-4" aria-hidden="true" />
      </a>
    )}
  </div>
);

const CaseFileDialog: React.FC<{ service: Service | null; isDe: boolean; onClose: () => void }> = ({ service, isDe, onClose }) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  useModalA11y(!!service, onClose, dialogRef);
  if (!service?.caseFile) return null;
  const cf = service.caseFile;
  // Portal: <main> is its own stacking context, so an overlay inside it would sit under the navbar.
  return createPortal(
    <div className={ui.overlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="mc-case-title" tabIndex={-1} className={`${ui.panel} max-w-3xl`}>
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">{isDe ? 'Fallakte' : 'Case file'} · {service.name}</p>
            <h3 id="mc-case-title" className="mt-1 font-display text-xl font-bold text-fg">{service.role}</h3>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
              <StatusChip status={service.status} isDe={isDe} />
              {service.statusNote && <span>{service.statusNote}</span>}
            </div>
          </div>
          <button type="button" onClick={onClose} className={ui.iconBtn} aria-label={isDe ? 'Schließen' : 'Close'}>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <ol className="space-y-0 px-5 py-5 sm:px-6">
          {STEPS.map((st, i) => (
            <li key={st.key} className="relative grid grid-cols-[2rem_1fr] gap-3 pb-5 last:pb-0">
              {i < STEPS.length - 1 && <span className="absolute left-[0.95rem] top-8 bottom-0 w-px bg-line" aria-hidden="true" />}
              <span className="relative z-[1] flex h-8 w-8 items-center justify-center rounded-lg border border-line-strong bg-surface-2 font-mono text-xs text-accent-fg">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-subtle">{isDe ? st.de : st.en}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-fg">{cf[st.key]}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 sm:px-6">
          <p className="font-mono text-xs text-muted">{service.result}</p>
          <Actions s={{ ...service, caseFile: undefined }} isDe={isDe} onOpen={() => {}} />
        </div>
      </div>
    </div>,
    document.body,
  );
};

export const MissionControl: React.FC<MissionControlProps> = ({ language = 'en' }) => {
  const isDe = language === 'de';
  const [open, setOpen] = useState<Service | null>(null);
  const counts = SERVICES.reduce<Record<string, number>>((a, s) => ({ ...a, [s.status]: (a[s.status] ?? 0) + 1 }), {});
  const stats = [{ value: String(PROJECTS_DATA.length), label: isDe ? 'Projekte im Portfolio' : 'projects in this portfolio', source: 'PROJECTS_DATA' }, ...MISSION_STATS];

  return (
    <section id="mission-control" aria-labelledby="mc-title" className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
          {/* Console bar */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line bg-surface-2/60 px-4 py-2.5 sm:px-6">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              <Activity className="h-3.5 w-3.5 text-accent-fg" aria-hidden="true" />
              JD · Mission Control
            </p>
            <p className="font-mono text-[11px] text-muted">
              <span className="mc-dot mr-2 inline-block h-2 w-2 rounded-full bg-success align-middle" aria-hidden="true" />
              {SERVICES.length} {isDe ? 'Systeme' : 'systems'} · {counts.live ?? 0} live · {counts.demo ?? 0} demo · {counts.local ?? 0} {isDe ? 'lokal' : 'local'}
              {counts['in-progress'] ? ` · ${counts['in-progress']} ${isDe ? 'in Arbeit' : 'in progress'}` : ''}
              <span className="text-subtle"> · {isDe ? 'Stand' : 'as of'} {fmtDate(MISSION_CONTROL_UPDATED, isDe)}</span>
            </p>
          </div>

          <div className="px-4 py-8 sm:px-6 sm:py-10">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-fg">Forward Deployed AI Engineer</p>
            <h2 id="mc-title" className="mt-2 font-display text-2xl font-bold text-fg sm:text-3xl text-balance">
              {isDe ? 'Systeme, die laufen – mit den Zahlen dazu' : 'Systems that run, with the numbers to prove it'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
              {isDe
                ? 'Meine wichtigsten Projekte als überwachte Dienste: Status, Tests, letzter Stand und die Fallakte dazu – vom Problem bis zur Wirkung.'
                : 'My main projects as monitored services: status, tests, last update and a case file for each one, from the problem to the impact.'}
            </p>

            {/* Stats strip */}
            <Stagger as="dl" className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-5">
              {stats.map((s) => (
                <StaggerItem key={s.label} className="bg-surface px-4 py-3 last:col-span-2 lg:last:col-span-1">
                  <dt className="text-xs text-muted">{s.label}</dt>
                  <dd className="font-mono text-2xl font-semibold tabular-nums text-fg">{s.value}</dd>
                </StaggerItem>
              ))}
            </Stagger>

            {/* Service table (md and up) */}
            <div className="mt-6 hidden md:block">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">{isDe ? 'Projekte als Dienste' : 'Projects as services'}</caption>
                <thead>
                  <tr className="border-b border-line font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
                    <th scope="col" className="py-2 pr-3 font-medium">{isDe ? 'Dienst' : 'Service'}</th>
                    <th scope="col" className="py-2 pr-3 font-medium">Status</th>
                    <th scope="col" className="py-2 pr-3 font-medium">Tests</th>
                    <th scope="col" className="py-2 pr-3 font-medium">{isDe ? 'Aktualisiert' : 'Updated'}</th>
                    <th scope="col" className="py-2 pr-3 font-medium">{isDe ? 'Ergebnis' : 'Result'}</th>
                    <th scope="col" className="py-2 font-medium"><span className="sr-only">{isDe ? 'Aktionen' : 'Actions'}</span></th>
                  </tr>
                </thead>
                <Stagger as="tbody">
                  {SERVICES.map((s) => (
                    <StaggerItem as="tr" key={s.id} className="border-b border-line/70 align-middle transition-colors hover:bg-surface-2/50">
                      <th scope="row" className="py-3 pr-3 font-normal">
                        <span className="block font-mono text-sm text-fg">{s.name}</span>
                        <span className="block text-xs text-muted">{s.role}</span>
                      </th>
                      <td className="py-3 pr-3">
                        <StatusChip status={s.status} isDe={isDe} />
                        {s.statusNote && <span className="mt-1 block text-[11px] text-subtle">{s.statusNote}</span>}
                      </td>
                      <td className="py-3 pr-3 font-mono text-xs text-muted">{s.tests ?? '–'}</td>
                      <td className="py-3 pr-3 font-mono text-xs text-muted whitespace-nowrap">{fmtDate(s.updated, isDe)}</td>
                      <td className="py-3 pr-3 font-mono text-xs text-fg">{s.result}</td>
                      <td className="py-3"><Actions s={s} isDe={isDe} onOpen={setOpen} /></td>
                    </StaggerItem>
                  ))}
                </Stagger>
              </table>
            </div>

            {/* Cards (phones) */}
            <Stagger as="ul" className="mt-6 space-y-3 md:hidden">
              {SERVICES.map((s) => (
                <StaggerItem as="li" key={s.id} className="lift-card rounded-xl border border-line bg-bg/40 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-sm text-fg break-words">{s.name}</p>
                      <p className="text-xs text-muted">{s.role}</p>
                    </div>
                    <StatusChip status={s.status} isDe={isDe} />
                  </div>
                  <p className="mt-2 font-mono text-xs text-fg">{s.result}</p>
                  <p className="mt-1 font-mono text-[11px] text-subtle">
                    {[s.tests, s.statusNote, fmtDate(s.updated, isDe)].filter(Boolean).join(' · ')}
                  </p>
                  <div className="mt-3"><Actions s={s} isDe={isDe} onOpen={setOpen} /></div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </div>
      <CaseFileDialog service={open} isDe={isDe} onClose={() => setOpen(null)} />
    </section>
  );
};
