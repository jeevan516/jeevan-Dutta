import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { scrollToSectionId } from '../../services/clientUtils';

export interface DeviceScreen {
  /** Project card id (scroll target: #project-card-<id>). */
  id: string;
  title: string;
  caption: { en: string; de: string };
  laptop: string;
  phone?: string;
  laptopAlt: { en: string; de: string };
}

/** Real screenshots of shipped projects, shown on the laptop and phone. */
export const HERO_SCREENS: DeviceScreen[] = [
  {
    id: 'rail-delay-copilot',
    title: 'Rail Delay Copilot',
    caption: { en: 'Will I catch my train? Live odds per connection', de: 'Erreiche ich meinen Zug? Live-Chancen je Anschluss' },
    laptop: './projects/rail-delay-copilot/cockpit-desktop.webp',
    phone: './projects/rail-delay-copilot/cockpit-mobile.webp',
    laptopAlt: { en: 'Rail Delay Copilot cockpit with delay forecasts', de: 'Rail Delay Copilot Cockpit mit Verspätungsprognosen' },
  },
  {
    id: 'electricity-hours',
    title: 'Electricity & Fuel',
    caption: { en: 'Cheapest hours to use power, forecast a day ahead', de: 'Günstigste Stromstunden, einen Tag im Voraus' },
    laptop: './projects/electricity-hours/dashboard.webp',
    phone: './projects/electricity-hours/insights-mobile.webp',
    laptopAlt: { en: 'Electricity price dashboard with hourly forecast', de: 'Strompreis-Dashboard mit stündlicher Prognose' },
  },
  {
    id: 'flood-early-warning',
    title: 'Flood Early Warning',
    caption: { en: 'River levels, tides and weather in one view', de: 'Pegel, Gezeiten und Wetter in einer Ansicht' },
    laptop: './projects/flood-early-warning/dashboard.webp',
    phone: './projects/flood-early-warning/phone.webp',
    laptopAlt: { en: 'Flood early warning dashboard with river levels', de: 'Hochwasser-Frühwarnung mit Pegelständen' },
  },
];

const AUTO_MS = 6000;
const REST = { x: 6, y: -14 }; // resting tilt in degrees

/**
 * A laptop with a phone in front of it, both drawn in CSS 3D. The rig tilts gently towards the
 * pointer and the screens cycle through real project screenshots. Under reduced motion the rig
 * keeps its resting angle and the screens change only when a tab is chosen.
 */
export const DeviceMockup: React.FC<{ language?: 'en' | 'de'; screens?: DeviceScreen[] }> = ({
  language = 'en',
  screens = HERO_SCREENS,
}) => {
  const isDe = language === 'de';
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false); // keyboard focus inside: hold still while someone reads or tabs
  const [chosen, setChosen] = useState(false); // stop auto-cycling once the visitor picks a screen
  const stageRef = useRef<HTMLDivElement>(null);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 120, damping: 18, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 120, damping: 18, mass: 0.6 });
  const rotateY = useTransform(sx, (v) => REST.y + v * 10);
  const rotateX = useTransform(sy, (v) => REST.x - v * 7);

  useEffect(() => {
    if (reduce || paused || focused || chosen || screens.length < 2) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') setActive((i) => (i + 1) % screens.length);
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [reduce, paused, focused, chosen, screens.length]);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return;
    px.set(((e.clientX - r.left) / r.width) * 2 - 1);
    py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
    setPaused(false);
  };

  const cur = screens[active];
  const lang = isDe ? 'de' : 'en';

  return (
    <figure
      className="dm"
      aria-label={isDe ? 'Projekt-Screenshots' : 'Project screenshots'}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div
        ref={stageRef}
        className="dm-stage"
        onPointerMove={onMove}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={onLeave}
      >
        <motion.div
          className="dm-rig"
          style={reduce ? { rotateX: REST.x, rotateY: REST.y } : { rotateX, rotateY }}
        >
          <div className="dm-laptop">
            <div className="dm-lid">
              <div className="dm-screen">
                {screens.map((s, i) => (
                  <img
                    key={s.id}
                    src={s.laptop}
                    alt={i === active ? s.laptopAlt[lang] : ''}
                    aria-hidden={i === active ? undefined : true}
                    width={1400}
                    height={875}
                    decoding="async"
                    loading={i === 0 ? 'eager' : 'lazy'}
                    fetchPriority={i === 0 ? 'high' : undefined}
                    className={i === active ? 'is-on' : ''}
                  />
                ))}
                <span className="dm-glare" aria-hidden="true" />
              </div>
            </div>
            <div className="dm-base" aria-hidden="true" />
          </div>

          {screens.some((s) => s.phone) && (
            <div className="dm-phone" aria-hidden="true">
              <div className="dm-phone__screen">
                {screens.map((s, i) =>
                  s.phone ? (
                    <img key={s.id} src={s.phone} alt="" width={390} height={844} decoding="async" loading="lazy" className={i === active ? 'is-on' : ''} />
                  ) : null,
                )}
                <span className="dm-glare" />
              </div>
            </div>
          )}
        </motion.div>
        <div className="dm-floor" aria-hidden="true" />
      </div>

      <figcaption className="dm-caption">
        <div className="dm-tabs" role="group" aria-label={isDe ? 'Projekt wählen' : 'Choose a project'}>
          {screens.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={i === active}
              onClick={() => {
                setActive(i);
                setChosen(true);
              }}
              className="dm-tab"
            >
              {s.title}
              {i === active && !reduce && !chosen && !paused && !focused && <span className="dm-tab__timer" aria-hidden="true" key={active} />}
            </button>
          ))}
        </div>
        {/* announce only screens the visitor picked, not the automatic 6-second rotation */}
        <p className="dm-note" aria-live={chosen ? 'polite' : 'off'}>
          <span className="text-muted">{cur.caption[lang]}</span>
          <a
            href={`#project-card-${cur.id}`}
            onClick={(e) => {
              if (scrollToSectionId(`project-card-${cur.id}`, 8)) e.preventDefault();
            }}
            className="dm-link"
          >
            {isDe ? 'Zum Projekt' : 'See project'}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </p>
      </figcaption>
    </figure>
  );
};

export default DeviceMockup;
