import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { SERVICES, type Service, type ServiceStatus } from '../../data/missionControl';
import { scrollToSectionId } from '../../services/clientUtils';

interface Props {
  language: 'en' | 'de';
}

/** The three systems the card prints; every name, result and status comes from missionControl.ts. */
export const TERMINAL_PICKS = ['rag-lab', 'taxi-demo', 'rail-delay-copilot'];

const STATUS: Record<ServiceStatus, { en: string; de: string }> = {
  live: { en: 'live', de: 'live' },
  demo: { en: 'demo', de: 'Demo' },
  local: { en: 'running', de: 'läuft' },
  'in-progress': { en: 'building', de: 'im Bau' },
};

const COMMAND = 'status --running';
const CHAR_MS = 55;
const LINE_MS = 380;

export const terminalServices = (): Service[] =>
  TERMINAL_PICKS.map((id) => SERVICES.find((s) => s.id === id)).filter((s): s is Service => !!s);

/**
 * Hero side card: a small dark terminal that types `$ status --running`, then prints three running
 * systems with their measured results, and ends on a link to Mission control with a blinking caret.
 * Under reduced motion every line is shown at once.
 */
export const HeroTerminalCard: React.FC<Props> = ({ language }) => {
  const isDe = language === 'de';
  const reduce = useReducedMotion();
  const picks = terminalServices();
  const total = picks.length + 1; // the system lines + the closing link line

  // typed: characters of the command shown; lines: how many output lines are visible
  const [typed, setTyped] = useState(reduce ? COMMAND.length : 0);
  const [lines, setLines] = useState(reduce ? total : 0);

  useEffect(() => {
    if (reduce) {
      setTyped(COMMAND.length);
      setLines(total);
      return;
    }
    let id: number;
    if (typed < COMMAND.length) {
      id = window.setTimeout(() => setTyped((n) => n + 1), typed === 0 ? 700 : CHAR_MS);
    } else if (lines < total) {
      id = window.setTimeout(() => setLines((n) => n + 1), LINE_MS);
    }
    return () => window.clearTimeout(id);
  }, [typed, lines, reduce, total]);

  const done = lines >= total;

  return (
    <aside className="hero-term bt-window" aria-label={isDe ? 'Laufende Systeme' : 'Running systems'}>
      <div className="bt-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span className="bt-title">jeevan@hamburg: ~/systems</span>
      </div>
      <div className="hero-term__body">
        <p className="hero-term__cmd">
          <span className="bt-prompt">$ </span>
          <span className="jd-visually-hidden">{COMMAND}</span>
          <span aria-hidden="true">{COMMAND.slice(0, typed)}</span>
          {typed < COMMAND.length && <span className="bt-caret" aria-hidden="true" />}
        </p>

        <ul className="hero-term__list">
          {picks.map((s, i) => (
            <li key={s.id} className="hero-term__line" data-shown={i < lines}>
              <span className="hero-term__row">
                <span className={`hero-term__dot hero-term__dot--${s.status}`} aria-hidden="true" />
                <span className="hero-term__sys">{s.name}</span>
                <span className="hero-term__chip">{STATUS[s.status][language]}</span>
              </span>
              <span className="hero-term__res">{s.result}</span>
            </li>
          ))}
        </ul>

        <p className="hero-term__line hero-term__end" data-shown={done}>
          <a
            href="#mission-control"
            className="hero-term__more"
            onClick={(e) => {
              if (scrollToSectionId('mission-control', 8)) e.preventDefault();
            }}
          >
            <span className="bt-prompt" aria-hidden="true">$ </span>
            {isDe ? `alle ${SERVICES.length} Systeme` : `all ${SERVICES.length} systems`}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <span className="hero-term__caret bt-caret" aria-hidden="true" />
        </p>
      </div>
    </aside>
  );
};

export default HeroTerminalCard;
