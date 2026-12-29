import React, { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Move3d, Pause, Play } from 'lucide-react';

// The whole three.js stack lives in this lazy chunk, fetched only when the card nears the viewport.
const DeskScene = lazy(() => import('./DeskScene'));

const PROJECTS = ['Rail Delay Copilot', 'Electricity & Fuel', 'Briefklar', 'Northstar RAG', 'Live Interpreter'];

const COPY = {
  en: {
    eyebrow: 'Workshop',
    title: 'Where the systems get built',
    body: 'A tiny 3D version of my desk. Drag to look around; the monitor scrolls through the projects I have shipped.',
    hint: 'Drag to rotate',
    pause: 'Pause rotation',
    play: 'Start rotation',
    loading: 'Loading 3D scene',
    skip: 'Skip 3D scene',
    alt: 'Interactive 3D illustration: a stylised developer with glasses, a white hoodie and sneakers sits on a black and lime gaming chair, typing at a white desk with a large dark-green monitor, a row of books and a potted plant, above a glowing teal and purple ring on the floor. Drag to rotate the view.',
    staticAlt: 'Illustration: a stylised developer at a desk with a large monitor on a gaming chair, above a glowing teal and purple ring.',
    projects: 'Projects shown on the monitor',
  },
  de: {
    eyebrow: 'Werkstatt',
    title: 'Hier entstehen die Systeme',
    body: 'Mein Schreibtisch als kleine 3D-Szene. Zum Umschauen ziehen; der Monitor zeigt durchlaufend die Projekte, die ich ausgeliefert habe.',
    hint: 'Zum Drehen ziehen',
    pause: 'Drehung anhalten',
    play: 'Drehung starten',
    loading: '3D-Szene wird geladen',
    skip: '3D-Szene überspringen',
    alt: 'Interaktive 3D-Illustration: Ein stilisierter Entwickler mit Brille, weißem Hoodie und Sneakern sitzt auf einem schwarz-limettengrünen Gaming-Stuhl und tippt an einem weißen Schreibtisch mit großem dunkelgrünem Monitor, einer Bücherreihe und einer Topfpflanze, über einem leuchtenden türkis-violetten Ring am Boden. Zum Drehen der Ansicht ziehen.',
    staticAlt: 'Illustration: ein stilisierter Entwickler am Schreibtisch mit großem Monitor auf einem Gaming-Stuhl, über einem leuchtenden türkis-violetten Ring.',
    projects: 'Projekte auf dem Monitor',
  },
} as const;

function hasWebGL(): boolean {
  if (typeof WebGLRenderingContext === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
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

export const DeskShowcase: React.FC<{ language?: 'en' | 'de' }> = ({ language = 'en' }) => {
  const t = COPY[language];
  const reduce = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false); // mount (and fetch) the 3D chunk
  const [visible, setVisible] = useState(false); // actually on screen: render frames
  const [webgl, setWebgl] = useState(true);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [touched, setTouched] = useState(false); // the hint fades for good after the first drag
  // null = follow the OS: rotating, unless the visitor asked for reduced motion. The button always lets them choose.
  const [rotateChoice, setRotateChoice] = useState<boolean | null>(null);
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    setWebgl(hasWebGL());
    setFinePointer(window.matchMedia('(pointer: fine)').matches);
  }, []);

  useEffect(() => {
    const el = frameRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true);
      setVisible(true);
      return;
    }
    // Fetch the 3D chunk shortly before the card is on screen, but only draw frames while it is visible.
    const nearIo = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true);
      },
      { rootMargin: '300px 0px' },
    );
    const visibleIo = new IntersectionObserver(
      (entries) => {
        for (const e of entries) setVisible(e.isIntersecting);
      },
      { rootMargin: '120px 0px' },
    );
    nearIo.observe(el);
    visibleIo.observe(el);
    return () => {
      nearIo.disconnect();
      visibleIo.disconnect();
    };
  }, []);

  const animate = rotateChoice ?? !reduce;
  const show3d = near && webgl && !failed;
  const onReady = useCallback(() => setReady(true), []);
  const onEngage = useCallback(() => {
    setEngaged(true);
    setTouched(true);
  }, []);
  const onError = useCallback(() => setFailed(true), []);

  return (
    <section id="desk-3d" aria-labelledby="desk-3d-title" className="mt-12 sm:mt-16">
      <div className="relative overflow-hidden rounded-3xl border border-line-strong bg-[#0b1426] shadow-[var(--jd-shadow-3)] text-[#e6edf3]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_45%,rgba(45,212,191,0.16),transparent_60%),radial-gradient(ellipse_at_85%_90%,rgba(167,139,250,0.18),transparent_55%)]"
        />
        <div className="relative grid lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
          {/* Copy */}
          <div className="order-2 lg:order-1 flex flex-col justify-center gap-4 p-6 sm:p-8 lg:px-9 lg:py-10">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#5fe8c8]">{t.eyebrow}</p>
            <h2 id="desk-3d-title" className="font-display text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-white">
              {t.title}
            </h2>
            <p className="text-[15px] leading-relaxed text-[#b3c2d1]">{t.body}</p>
            <ul aria-label={t.projects} className="flex flex-wrap gap-1.5">
              {PROJECTS.map((p) => (
                <li key={p} className="rounded-full border border-white/15 bg-white/5 px-2 py-1 font-mono text-[10.5px] text-[#cfe0ee]">
                  {p}
                </li>
              ))}
            </ul>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              {show3d && (
                <button
                  type="button"
                  onClick={() => setRotateChoice(!animate)}
                  aria-pressed={animate}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5fe8c8]"
                >
                  {animate ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                  {animate ? t.pause : t.play}
                </button>
              )}
              <a
                href="#desk-3d-end"
                onClick={(e) => {
                  e.preventDefault();
                  const end = document.getElementById('desk-3d-end');
                  end?.focus();
                  end?.scrollIntoView({ block: 'nearest' });
                }}
                className="rounded-full px-1 py-1 text-sm text-[#b3c2d1] underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5fe8c8] sr-only focus:not-sr-only"
              >
                {t.skip}
              </a>
            </div>
          </div>

          {/* Scene */}
          <div
            ref={frameRef}
            onPointerLeave={() => setEngaged(false)}
            className="order-1 lg:order-2 relative h-[340px] sm:h-[420px] lg:h-[500px] min-[1900px]:h-[600px]"
          >
            <div role="img" aria-label={t.alt} className="absolute inset-0">
              <img
                src="./desk-3d-fallback.jpg"
                alt=""
                width={1100}
                height={700}
                loading="lazy"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ${show3d && ready ? 'opacity-0' : 'opacity-100'}`}
              />
              {show3d && (
                <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}>
                  <SceneBoundary onError={onError}>
                    <Suspense fallback={null}>
                      <DeskScene
                        active={visible}
                        animate={animate}
                        allowZoom={finePointer && engaged}
                        reducedMotion={Boolean(reduce)}
                        onEngage={onEngage}
                        onReady={onReady}
                      />
                    </Suspense>
                  </SceneBoundary>
                </div>
              )}
            </div>
            {show3d && !ready && (
              <p
                role="status"
                className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0b1426]/80 px-3 py-1.5 font-mono text-xs text-[#cfe0ee] backdrop-blur-sm"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#5fe8c8]" aria-hidden="true" />
                {t.loading}
              </p>
            )}
            {show3d && ready && (
              <p
                aria-hidden="true"
                className={`pointer-events-none absolute right-3 top-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0b1426]/80 px-3 py-1.5 font-mono text-xs text-[#cfe0ee] backdrop-blur-sm transition-opacity duration-700 ${touched ? 'opacity-0' : 'opacity-100'}`}
              >
                <Move3d className="h-3.5 w-3.5 text-[#5fe8c8]" aria-hidden="true" />
                {t.hint}
              </p>
            )}
          </div>
        </div>
      </div>
      <div id="desk-3d-end" tabIndex={-1} className="h-px outline-none" />
    </section>
  );
};

export default DeskShowcase;
