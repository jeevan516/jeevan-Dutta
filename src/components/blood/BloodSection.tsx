import React, { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Droplet } from 'lucide-react';
import { copyText, scrollToSectionId } from '../../services/clientUtils';
import { BloodTerminal, type TermStep } from './BloodTerminal';

// three.js lives in this lazy chunk, fetched only when the section nears the viewport
const BloodLiquid = lazy(() => import('./BloodLiquid'));

type Lang = 'en' | 'de';
const LIVE = 'https://jeevan516.github.io/live-demos/';

/** Real numbers from the merged PRs and the projects' notes (28 Dec 2026). */
const USES: {
  project: string;
  what: { en: string; de: string };
  bytes: number;
  parity: { en: string; de: string };
  href: string;
  external: boolean;
  linkLabel: { en: string; de: string };
}[] = [
  {
    project: 'railplan',
    what: { en: 'Chance to catch a connection, in a CLI and a web page', de: 'Chance auf den Anschluss, als CLI und Webseite' },
    bytes: 3453,
    parity: { en: '8 of 8 trains match', de: '8 von 8 Zügen gleich' },
    href: `${LIVE}railplan/`,
    external: true,
    linkLabel: { en: 'Live demo', de: 'Live-Demo' },
  },
  {
    project: 'Rail Delay Copilot',
    what: { en: 'Plan ahead: transfer odds update as you drag', de: 'Vorausplanen: Umstiegschance beim Ziehen' },
    bytes: 3453,
    parity: { en: '1,694 of 1,694 cases', de: '1.694 von 1.694 Fällen' },
    href: '#project-card-rail-delay-copilot',
    external: false,
    linkLabel: { en: 'Project', de: 'Projekt' },
  },
  {
    project: 'Electricity & Fuel',
    what: { en: 'Cheapest 3 hours of the day', de: 'Günstigste 3 Stunden des Tages' },
    bytes: 2384,
    parity: { en: '100 % of 4,400+ checks', de: '100 % von 4.400+ Prüfungen' },
    href: `${LIVE}electricity/`,
    external: true,
    linkLabel: { en: 'Live demo', de: 'Live-Demo' },
  },
  {
    project: 'Flood Early Warning',
    what: { en: 'High and low tides from live water levels', de: 'Hoch- und Niedrigwasser aus Live-Pegeln' },
    bytes: 3968,
    parity: { en: '1,293 tides, all equal', de: '1.293 Tiden, alle gleich' },
    href: `${LIVE}flood/`,
    external: true,
    linkLabel: { en: 'Live demo', de: 'Live-Demo' },
  },
  {
    project: 'Job portal',
    what: { en: 'Job fit score, next to the TypeScript score', de: 'Job-Fit-Score, neben dem TypeScript-Score' },
    bytes: 2232,
    parity: { en: '7,644 + 182 real, 0 off', de: '7.644 + 182 echte, 0 Abweichung' },
    href: '#project-card-job-search-portal',
    external: false,
    linkLabel: { en: 'Project', de: 'Projekt' },
  },
];
const MAX_BYTES = 4096;

/** The play session: real commands and the output Blood 0.0.25 printed in the sandbox (28 Dec 2026). */
const COMMANDS: TermStep[] = [
  {
    cmd: 'docker exec -it blood-sandbox bash',
    cwd: '~',
    note: { en: 'Blood lives only in this container', de: 'Blood läuft nur in diesem Container' },
    out: [],
  },
  {
    cmd: 'blood --version',
    cwd: '/work',
    note: { en: 'pre-alpha', de: 'Pre-Alpha' },
    out: ['blood 0.0.25 (#39b35b9a, store vintage #e480e909)'],
  },
  {
    cmd: 'blood new hello && cd hello',
    cwd: '/work',
    note: { en: 'new package', de: 'neues Paket' },
    out: ["Created Blood package 'hello' in hello"],
  },
  {
    cmd: 'cat main.blood',
    cwd: '/work/hello',
    note: { en: 'the code it starts with', de: 'der Startcode' },
    out: [
      'namespace hello',
      '',
      'pub fn greet() -> str {',
      '    "hello from hello\\n"',
      '}',
      '',
      'pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {',
      '    std.sys.Stdio.write_out(greet())?',
      '}',
      '',
      'test "greets" {',
      '    assert greet() == "hello from hello\\n"',
      '}',
    ],
  },
  {
    cmd: 'blood test',
    cwd: '/work/hello',
    note: { en: 'run the tests', de: 'Tests ausführen' },
    out: ['ok listed=0 picked=1 executed=1 passed=1 failed=0 skipped=0 refused=0'],
  },
  {
    cmd: 'blood run',
    cwd: '/work/hello',
    note: { en: 'run main', de: 'main ausführen' },
    out: ['hello from hello'],
  },
  {
    cmd: 'blood build hello.main --target wasm32-unknown-unknown --emit cdylib --opt s -o hello.wasm',
    cwd: '/work/hello',
    // on a fresh package this stops: it needs an @export fn, named in package.blood
    note: {
      en: 'build for the browser (needs an @export fn, listed in package.blood ffi)',
      de: 'für den Browser bauen (braucht eine @export-Funktion, in package.blood unter ffi)',
    },
    out: [
      "error: no @export functions found in 'hello.main' for --cdylib/--staticlib",
      '# add @export to a fn and list it under ffi in package.blood, as railplan does:',
    ],
  },
  {
    cmd: 'cd /work/web && blood build railweb.main --target wasm32-unknown-unknown --emit cdylib --opt s -o railweb.wasm',
    cwd: '/work/hello',
    note: { en: 'the railplan module (3,453 bytes)', de: 'das railplan-Modul (3.453 Bytes)' },
    out: ['ok: built railweb -> railweb.wasm'],
  },
  {
    cmd: 'blood guide language',
    cwd: '/work/web',
    note: { en: 'the language guide', de: 'Sprach-Anleitung' },
    out: ['# prints the language guide'],
  },
];

const COPY = {
  en: {
    label: 'New language',
    title: 'Blood, in four of my projects',
    lead: ['A', 'pre-alpha', 'language that compiles to', 'WebAssembly', '. I moved small, exact pieces of real projects into it and check that it gives the', 'same answer', 'as the original code.'],
    liquidLabel: 'WebAssembly',
    liquidNote: 'A Blood-red drop in three.js.',
    liquidSplash: 'Click or tap it to splash.',
    splash: 'Splash',
    stageAria: 'Interactive 3D red liquid. Press Enter or Space to splash it.',
    stats: ['projects use Blood', 'KB at most per module', 'parity cases, 0 off', 'Blood tests'],
    whereLabel: 'Where it runs',
    whereNote: 'Each module is a few KB and needs no imports. In the four projects the page falls back to the original code if it fails to load; railplan, which is Blood only, shows an error instead.',
    cols: ['Project', 'What Blood computes', 'Size', 'Same answer as the original', ''],
    playLabel: 'Play with it',
    playNote: 'Blood is pre-alpha, so it runs in a Docker sandbox, never on my machine. Watch a real session, pick a command to replay it, or copy it.',
    playLive: 'Try Blood in the browser (railplan)',
    copy: 'copy',
    copied: 'copied',
    cmdsLabel: 'Blood commands',
    replay: 'Play in the terminal',
    source: 'Theme and idea from blood-lang.org',
  },
  de: {
    label: 'Neue Sprache',
    title: 'Blood, in vier meiner Projekte',
    lead: ['Eine', 'Pre-Alpha', 'Sprache, die nach', 'WebAssembly', 'kompiliert. Ich habe kleine, exakte Teile echter Projekte darin umgesetzt und prüfe, dass sie die', 'gleiche Antwort', 'wie der Originalcode liefert.'],
    liquidLabel: 'WebAssembly',
    liquidNote: 'Ein blutroter Tropfen in three.js.',
    liquidSplash: 'Zum Spritzen klicken oder tippen.',
    splash: 'Spritzen',
    stageAria: 'Interaktive rote 3D-Flüssigkeit. Enter oder Leertaste lässt sie spritzen.',
    stats: ['Projekte nutzen Blood', 'KB höchstens je Modul', 'Paritätsfälle, 0 Abweichung', 'Blood-Tests'],
    whereLabel: 'Wo es läuft',
    whereNote: 'Jedes Modul hat wenige KB und braucht keine Imports. In den vier Projekten nutzt die Seite den Originalcode, falls es nicht lädt; railplan, das nur Blood ist, zeigt dann einen Fehler.',
    cols: ['Projekt', 'Was Blood berechnet', 'Größe', 'Gleiche Antwort wie das Original', ''],
    playLabel: 'Selbst ausprobieren',
    playNote: 'Blood ist Pre-Alpha und läuft deshalb in einer Docker-Sandbox, nie direkt auf meinem Rechner. Sieh dir eine echte Sitzung an, spiel einen Befehl ab oder kopiere ihn.',
    playLive: 'Blood im Browser ausprobieren (railplan)',
    copy: 'kopieren',
    copied: 'kopiert',
    cmdsLabel: 'Blood-Befehle',
    replay: 'Im Terminal abspielen',
    source: 'Farben und Idee von blood-lang.org',
  },
} as const;

// Parity cases from the PRs: 1,694 (rail) + 7,644 + 182 (job portal) + 100 (flood) + 2,000 + 2,400 + 13 (electricity) + 8 (railplan)
const PARITY_CASES = 1694 + 7644 + 182 + 100 + 2000 + 2400 + 13 + 8;
// Blood tests: railplan 12 (7 CLI + 5 web), job portal 6, electricity 6, flood 5
const BLOOD_TESTS = 12 + 6 + 6 + 5;

const fmt = (n: number, lang: Lang) => n.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US');
const kb = (b: number, lang: Lang) => `${(b / 1000).toLocaleString(lang === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 1 })} KB`;

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

class Boundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const CopyBtn: React.FC<{ text: string; lang: Lang }> = ({ text, lang }) => {
  const [done, setDone] = useState(false);
  const timer = useRef(0);
  const t = COPY[lang];
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <>
      <button
        type="button"
        className="blood-copy"
        data-done={done}
        aria-label={`${t.copy}: ${text}`}
        onClick={async () => {
          if (await copyText(text)) {
            setDone(true);
            // a second click restarts the timer instead of being cut short by the first one
            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(() => setDone(false), 1600);
          }
        }}
      >
        {done ? t.copied : t.copy}
      </button>
      {/* the button's aria-label hides its text, so the result is announced here */}
      <span role="status" className="sr-only">
        {done ? t.copied : ''}
      </span>
    </>
  );
};

export const BloodSection: React.FC<{ language?: Lang }> = ({ language = 'en' }) => {
  const t = COPY[language];
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [splash, setSplash] = useState(0);

  useEffect(() => setWebgl(hasWebGL()), []);
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true);
      setVisible(true);
      return;
    }
    const a = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setNear(true), { rootMargin: '400px 0px' });
    const b = new IntersectionObserver((e) => e.forEach((x) => setVisible(x.isIntersecting)), { rootMargin: '80px 0px' });
    a.observe(el);
    b.observe(el);
    return () => {
      a.disconnect();
      b.disconnect();
    };
  }, []);

  const doSplash = useCallback(() => setSplash((n) => n + 1), []);
  const onReady = useCallback(() => setReady(true), []);
  const show3d = near && webgl && !failed;
  // Splash only where it shows: without WebGL nothing reacts, and under reduced motion the
  // on-demand canvas would draw one frame of the splash and stay frozen in it.
  const canSplash = webgl && !failed && !reduce;

  return (
    <section id="blood" aria-labelledby="blood-title" className="blood py-16 sm:py-20">
      <svg width="0" height="0" aria-hidden="true" focusable="false" className="absolute">
        <filter id="blood-ink">
          <feTurbulence type="fractalNoise" baseFrequency="0.025 0.0325" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="1.9" />
        </filter>
      </svg>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Head */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center pb-10">
          <div>
            <p className="blood-label inline-flex items-center gap-2">
              <Droplet className="w-4 h-4 blood-red" aria-hidden="true" />
              {t.label}
            </p>
            <p className="blood-wordmark mt-4" aria-hidden="true">BLOOD</p>
            <h2 id="blood-title" className="blood-title mt-3 text-2xl sm:text-3xl text-[var(--blood-ink)]">{t.title}</h2>
            <p className="mt-5 text-lg leading-relaxed max-w-xl text-[var(--blood-ink)]">
              {t.lead[0]} <span className="blood-mark">{t.lead[1]}</span> {t.lead[2]} <span className="blood-mark">{t.lead[3]}</span>
              {t.lead[4].startsWith('.') ? '' : ' '}
              {t.lead[4]} <span className="blood-mark">{t.lead[5]}</span> {t.lead[6]}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`${LIVE}railplan/`} target="_blank" rel="noopener noreferrer" className="blood-btn no-underline">
                {t.playLive}
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
              {canSplash && (
                <button type="button" className="blood-btn" onClick={doSplash}>
                  <Droplet className="w-4 h-4" aria-hidden="true" />
                  {t.splash}
                </button>
              )}
            </div>
          </div>

          {/* 3D liquid */}
          <figure className="m-0">
            <div
              ref={stageRef}
              className={`blood-stage${canSplash ? '' : ' blood-stage--still'}`}
              {...(canSplash
                ? {
                    role: 'button',
                    tabIndex: 0,
                    'aria-label': t.stageAria,
                    onClick: doSplash,
                    onKeyDown: (e: React.KeyboardEvent) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        doSplash();
                      }
                    },
                  }
                : {})}
            >
              <div className={`blood-stage__fallback transition-opacity duration-700 ${show3d && ready ? 'opacity-0' : 'opacity-100'}`} aria-hidden="true" />
              {show3d && (
                <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
                  <Boundary onError={() => setFailed(true)}>
                    <Suspense fallback={null}>
                      <BloodLiquid active={visible} animate={!reduce} splash={canSplash ? splash : 0} onReady={onReady} />
                    </Suspense>
                  </Boundary>
                </div>
              )}
            </div>
            <figcaption className="mt-3 flex flex-wrap items-baseline gap-x-3 font-mono text-xs blood-muted">
              <span className="blood-red uppercase tracking-[0.14em]">{t.liquidLabel}</span>
              <span>
                {t.liquidNote}
                {canSplash && ` ${t.liquidSplash}`}
              </span>
            </figcaption>
          </figure>
        </div>

        {/* Numbers */}
        <dl className="blood-stats mb-4">
          {[
            [String(USES.length - 1), t.stats[0]],
            [kb(Math.max(...USES.map((u) => u.bytes)), language).replace(' KB', ''), t.stats[1]],
            [fmt(PARITY_CASES, language), t.stats[2]],
            [String(BLOOD_TESTS), t.stats[3]],
          ].map(([n, label]) => (
            <div key={label} className="blood-stat">
              <dt className="sr-only">{label}</dt>
              <dd className="blood-stat__n tabular-nums">{n}</dd>
              <dd className="mt-1.5 font-mono text-xs blood-muted" aria-hidden="true">
                {label}
              </dd>
            </div>
          ))}
        </dl>

        {/* Where it runs */}
        <div className="blood-band">
          <div>
            <h3 className="blood-label">{t.whereLabel}</h3>
            <p className="mt-3 text-sm leading-relaxed blood-muted">{t.whereNote}</p>
          </div>
          <div>
            <div className="hidden min-[900px]:grid blood-row !border-b-0 !py-0 !pb-2 font-mono text-[11px] uppercase tracking-[0.12em] blood-muted" aria-hidden="true">
              {t.cols.map((c, i) => (
                <span key={i}>{c}</span>
              ))}
            </div>
            <ul className="blood-rows">
              {USES.map((u) => (
                <li key={u.project} className="blood-row">
                  <span className="font-semibold text-[var(--blood-ink)]">{u.project}</span>
                  <span className="text-sm blood-muted">{u.what[language]}</span>
                  <span className="font-mono text-sm text-[var(--blood-ink)] tabular-nums">
                    {kb(u.bytes, language)}
                    <span className="blood-bar" aria-hidden="true">
                      <span style={{ width: `${Math.round((u.bytes / MAX_BYTES) * 100)}%` }} />
                    </span>
                  </span>
                  <span className="font-mono text-sm blood-red">{u.parity[language]}</span>
                  <a
                    href={u.href}
                    className="blood-link"
                    {...(u.external
                      ? { target: '_blank', rel: 'noopener noreferrer' }
                      : {
                          onClick: (e: React.MouseEvent) => {
                            if (scrollToSectionId(u.href.slice(1), 8)) e.preventDefault();
                          },
                        })}
                  >
                    {u.linkLabel[language]}
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="sr-only">: {u.project}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Commands */}
        <div className="blood-band">
          <div>
            <h3 className="blood-label">{t.playLabel}</h3>
            <p className="mt-3 text-sm leading-relaxed blood-muted">{t.playNote}</p>
          </div>
          <BloodTerminal
            steps={COMMANDS}
            language={language}
            label={t.cmdsLabel}
            replayLabel={t.replay}
            renderCopy={(text) => <CopyBtn text={text} lang={language} />}
          />
        </div>

        <p className="mt-2 font-mono text-[11px] blood-muted">{t.source}</p>
      </div>
    </section>
  );
};

export default BloodSection;
