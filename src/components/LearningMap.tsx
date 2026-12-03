import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Brain, Pause, Play, RotateCcw } from 'lucide-react';
import {
  LEARNING_EDGES,
  LEARNING_LAYERS,
  LEARNING_NODES,
  PROJECTS_AFTER_LAYER,
  TOOLS_AFTER_LAYER,
  type LearningNode,
} from '../data/learningMap';

interface LearningMapProps {
  language?: 'en' | 'de';
}

const LAYERS = LEARNING_LAYERS.length;
const STEP_MS = 1500; // one layer per step
const CYCLE = LAYERS + 1.5; // hold the finished network for a moment, then replay
const VERTICAL_BELOW = 640; // px: on phones the layers stack top to bottom
const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg/60';

interface Point { x: number; y: number }

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Node positions for the current width: columns on wide screens, rows on phones. */
function layout(width: number) {
  const vertical = width < VERTICAL_BELOW;
  const byLayer = LEARNING_LAYERS.map((_, i) => LEARNING_NODES.filter((n) => n.layer === i));
  const maxPerLayer = Math.max(...byLayer.map((l) => l.length));
  const pos = new Map<string, Point>();
  let height: number;
  if (!vertical) {
    const padX = 84; // room for the outer layer labels
    const top = 56;
    const gap = 34;
    height = top + maxPerLayer * gap + 16;
    byLayer.forEach((nodes, li) => {
      const x = padX + (li * (width - 2 * padX)) / (LAYERS - 1);
      const offset = top + ((maxPerLayer - nodes.length) * gap) / 2 + gap / 2;
      nodes.forEach((n, ni) => pos.set(n.id, { x, y: offset + ni * gap }));
    });
  } else {
    const padX = 22;
    const rowGap = 92;
    const top = 44;
    height = top + (LAYERS - 1) * rowGap + 40;
    byLayer.forEach((nodes, li) => {
      const y = top + li * rowGap;
      const span = width - 2 * padX;
      nodes.forEach((n, ni) =>
        pos.set(n.id, { x: padX + (nodes.length === 1 ? span / 2 : (ni * span) / (nodes.length - 1)), y }),
      );
    });
  }
  return { vertical, pos, height, byLayer };
}

export const LearningMap: React.FC<LearningMapProps> = ({ language = 'en' }) => {
  const isDe = language === 'de';
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(960);
  const [reduced] = useState(prefersReducedMotion);
  const [running, setRunning] = useState(!reduced);
  const [phase, setPhase] = useState(reduced ? LAYERS : 0);
  const [active, setActive] = useState<string | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.max(280, Math.floor(el.clientWidth))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    let id = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      setPhase((p) => (p + dt / STEP_MS) % CYCLE);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [running]);

  const { vertical, pos, height, byLayer } = useMemo(() => layout(width), [width]);
  const current = Math.min(Math.floor(phase), LAYERS); // layer the signal is entering
  const frac = phase - Math.floor(phase);
  const shown = Math.min(current, LAYERS - 1); // layer the readout describes
  const nodeById = useMemo(() => new Map(LEARNING_NODES.map((n) => [n.id, n])), []);

  const activation = (n: LearningNode) => {
    if (n.layer < current) return 1;
    if (n.layer === current) return Math.max(0, (frac - 0.55) / 0.45);
    return 0;
  };

  const activeNode = active ? nodeById.get(active) ?? null : null;
  const activeEdges = active ? LEARNING_EDGES.filter((e) => e.from === active || e.to === active) : [];

  const jump = (n: LearningNode) => {
    const el = document.getElementById(n.cardId) ?? document.getElementById('projects');
    if (!el) return;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    el.classList.add('learning-flash');
    window.setTimeout(() => el.classList.remove('learning-flash'), 1800);
  };

  const restart = () => {
    setPhase(reduced ? LAYERS : 0);
    if (!reduced) setRunning(true);
  };

  // Tools curve for the readout sparkline (cumulative distinct tools after each layer).
  const maxTools = TOOLS_AFTER_LAYER[LAYERS - 1] || 1;
  const spark = TOOLS_AFTER_LAYER.map((t, i) => `${(i / (LAYERS - 1)) * 100},${28 - (t / maxTools) * 26}`).join(' ');

  const tip = activeNode ? pos.get(activeNode.id) : null;

  return (
    <section id="learning-map" aria-labelledby="lm-title" className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-fg">{isDe ? 'Lernkarte' : 'Learning map'}</p>
        <h2 id="lm-title" className="mt-2 font-display text-2xl font-bold text-fg sm:text-3xl text-balance">
          {isDe ? 'Wie mein Wissen sich vernetzt hat' : 'How my skills wired together'}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
          {isDe
            ? 'Jeder Punkt ist ein echtes Projekt, jede Schicht eine Lernphase. Eine Linie heißt: das spätere Projekt nutzt Werkzeuge aus dem früheren. Fahre über einen Punkt für das Ergebnis, klicke, um zur Projektkarte zu springen.'
            : 'Every node is a real project, every layer a stage of my learning. A line means the later project reuses tools from the earlier one. Hover a node for its result, click to jump to its project card.'}
        </p>

        <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-2/60 px-4 py-2.5 sm:px-6">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              <Brain className="h-3.5 w-3.5 text-accent-fg" aria-hidden="true" />
              {isDe ? 'Lernnetz' : 'Learning network'} · {LEARNING_NODES.length} {isDe ? 'Projekte' : 'projects'} · {LEARNING_EDGES.length} {isDe ? 'Verbindungen' : 'links'}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                disabled={reduced}
                aria-pressed={!running}
                aria-label={running ? (isDe ? 'Animation anhalten' : 'Pause animation') : (isDe ? 'Animation abspielen' : 'Play animation')}
                title={reduced ? (isDe ? 'Bewegung reduziert' : 'Reduced motion') : running ? 'Pause' : 'Play'}
                className={`rounded-lg border border-line-strong bg-surface-2 p-1.5 text-muted transition-colors hover:bg-line-strong disabled:opacity-50 ${focusRing}`}
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 text-accent-fg" />}
              </button>
              <button
                type="button"
                onClick={restart}
                aria-label={isDe ? 'Von vorn' : 'Restart'}
                title={isDe ? 'Von vorn' : 'Restart'}
                className={`rounded-lg border border-line-strong bg-surface-2 p-1.5 text-muted transition-colors hover:bg-line-strong ${focusRing}`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div ref={wrapRef} className="relative w-full" style={{ height }}>
            <svg
              width={width}
              height={height}
              viewBox={`0 0 ${width} ${height}`}
              className="block"
              role="group"
              aria-label={isDe ? 'Lernnetz aus Projekten, nach Lernphasen geordnet' : 'Learning network of projects, ordered by learning stage'}
            >
              {/* Layer labels */}
              {LEARNING_LAYERS.map((l, i) => {
                const first = byLayer[i][0] ? pos.get(byLayer[i][0].id) : null;
                if (!first) return null;
                const lit = i < current || (i === current && frac > 0.55);
                return vertical ? (
                  <text key={l.name} x={16} y={first.y - 18} className="font-mono" style={{ fontSize: 11, fill: lit ? l.swatch.text : 'var(--color-subtle, #8a94a6)' }}>
                    {(isDe ? l.nameDe : l.name).toUpperCase()} · {byLayer[i].length}
                  </text>
                ) : (
                  <text key={l.name} x={first.x} y={22} textAnchor="middle" className="font-mono" style={{ fontSize: 11, fontWeight: 600, fill: lit ? l.swatch.text : 'var(--color-subtle, #8a94a6)' }}>
                    {isDe ? l.nameDe : l.name}
                    <tspan x={first.x} dy={14} style={{ fontSize: 10, fontWeight: 400, fill: 'var(--color-subtle, #8a94a6)' }}>
                      {byLayer[i].length} {isDe ? 'Projekte' : 'projects'}
                    </tspan>
                  </text>
                );
              })}

              {/* Edges */}
              {LEARNING_EDGES.map((e) => {
                const a = pos.get(e.from);
                const b = pos.get(e.to);
                const to = nodeById.get(e.to);
                if (!a || !b || !to) return null;
                const hot = activeEdges.includes(e);
                const lit = to.layer < current;
                return (
                  <line
                    key={`${e.from}-${e.to}`}
                    x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                    style={{
                      stroke: hot ? LEARNING_LAYERS[to.layer].swatch.fill : 'var(--color-line-strong, #3a4558)',
                      strokeOpacity: hot ? 0.95 : lit ? 0.45 : 0.18,
                      strokeWidth: hot ? 1.8 : 1,
                    }}
                  />
                );
              })}

              {/* Signals travelling into the layer being learned */}
              {!reduced && current < LAYERS &&
                LEARNING_EDGES.filter((e) => nodeById.get(e.to)?.layer === current).map((e) => {
                  const a = pos.get(e.from);
                  const b = pos.get(e.to);
                  if (!a || !b) return null;
                  const t = Math.min(1, frac / 0.7);
                  return (
                    <circle
                      key={`p-${e.from}-${e.to}`}
                      cx={a.x + (b.x - a.x) * t}
                      cy={a.y + (b.y - a.y) * t}
                      r={2.6}
                      style={{ fill: LEARNING_LAYERS[current].swatch.fill, opacity: t < 1 ? 0.95 : 0 }}
                    />
                  );
                })}

              {/* Nodes */}
              {LEARNING_NODES.map((n) => {
                const p = pos.get(n.id);
                if (!p) return null;
                const act = activation(n);
                const sw = LEARNING_LAYERS[n.layer].swatch;
                const isActive = active === n.id;
                return (
                  <g
                    key={n.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${n.title} (${isDe ? LEARNING_LAYERS[n.layer].nameDe : LEARNING_LAYERS[n.layer].name}): ${n.result}`}
                    className="cursor-pointer outline-none"
                    onMouseEnter={() => setActive(n.id)}
                    onMouseLeave={() => setActive((a) => (a === n.id ? null : a))}
                    onFocus={() => setActive(n.id)}
                    onBlur={() => setActive((a) => (a === n.id ? null : a))}
                    onClick={() => jump(n)}
                    onKeyDown={(ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        jump(n);
                      }
                    }}
                  >
                    <circle cx={p.x} cy={p.y} r={14} style={{ fill: 'transparent' }} />
                    {act > 0 && <circle cx={p.x} cy={p.y} r={9 + act * 3} style={{ fill: sw.fill, opacity: 0.18 * act }} />}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isActive ? 8 : 6.5}
                      style={{
                        fill: act > 0 ? sw.fill : 'var(--color-surface-2, #1c2433)',
                        fillOpacity: act > 0 ? 0.35 + 0.65 * act : 1,
                        stroke: sw.fill,
                        strokeWidth: isActive ? 2.5 : 1.5,
                      }}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Tooltip */}
            {activeNode && tip && (
              <div
                role="tooltip"
                className="pointer-events-none absolute z-10 w-64 max-w-[80vw] rounded-xl border border-line-strong bg-surface p-3 text-left shadow-lg"
                style={{
                  left: Math.min(Math.max(tip.x - 128, 8), width - 264),
                  top: tip.y + 16 + 120 > height ? tip.y - 130 : tip.y + 16,
                }}
              >
                <p className="font-mono text-[10px] uppercase tracking-wide" style={{ color: LEARNING_LAYERS[activeNode.layer].swatch.text }}>
                  {isDe ? LEARNING_LAYERS[activeNode.layer].nameDe : LEARNING_LAYERS[activeNode.layer].name}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-fg">{activeNode.title}</p>
                <p className="mt-1 text-xs text-muted">{activeNode.result}</p>
                {activeEdges.some((e) => e.to === activeNode.id) && (
                  <p className="mt-1.5 text-[11px] text-subtle">
                    {isDe ? 'baut auf' : 'builds on'}:{' '}
                    {activeEdges
                      .filter((e) => e.to === activeNode.id)
                      .map((e) => `${nodeById.get(e.from)?.title} (${e.shared.slice(0, 3).join(', ')})`)
                      .join('; ')}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Readout */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line px-4 py-2.5 font-mono text-xs text-muted sm:px-6">
            <span>
              {isDe ? 'Phase' : 'stage'} <span className="text-fg">{shown + 1}/{LAYERS}</span>
            </span>
            <span>
              {isDe ? 'Projekte' : 'projects'} <span className="text-accent-fg">{PROJECTS_AFTER_LAYER[shown]}</span>
            </span>
            <span>
              {isDe ? 'Werkzeuge' : 'tools in use'} <span className="text-warning">{TOOLS_AFTER_LAYER[shown]}</span>
            </span>
            <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-6 w-24" aria-hidden="true">
              <polyline points={spark} fill="none" style={{ stroke: 'var(--color-line-strong, #3a4558)' }} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
              <polyline
                points={spark.split(' ').slice(0, shown + 1).join(' ')}
                fill="none"
                style={{ stroke: 'var(--c-mlops)' }}
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span className="ml-auto hidden text-subtle sm:inline">
              {reduced ? (isDe ? 'statisch' : 'static') : running ? (isDe ? 'lernt …' : 'learning…') : (isDe ? 'pausiert' : 'paused')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
