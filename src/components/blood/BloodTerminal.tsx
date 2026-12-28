import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Play } from 'lucide-react';

type Lang = 'en' | 'de';

export interface TermStep {
  cmd: string;
  note: { en: string; de: string };
  /** Real output, captured in the blood-sandbox container (Blood 0.0.25, 28 Dec 2026). */
  out: string[];
  /** Directory shown in the prompt while the command runs. */
  cwd: string;
}

const TYPE_MS = 28; // per character
const HOLD_MS = 2600; // after the output, before the next command

const KEYWORDS = /\b(namespace|pub|fn|needs|fails|test|assert)\b/g;

/** Colours Blood keywords and strings in source lines; everything else stays ink. */
function highlight(line: string): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  const re = new RegExp(`${KEYWORDS.source}|("[^"]*")`, 'g');
  for (const m of line.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) parts.push(line.slice(last, i));
    parts.push(
      <span key={i} className={m[1] ? 'bt-kw' : 'bt-str'}>
        {m[0]}
      </span>,
    );
    last = i + m[0].length;
  }
  parts.push(line.slice(last));
  return parts;
}

function outClass(line: string): string {
  if (/^(ok|created)\b/i.test(line)) return 'bt-ok';
  if (/^error\b/i.test(line)) return 'bt-err';
  if (/^#/.test(line)) return 'bt-dim';
  return '';
}

/**
 * A terminal that replays real Blood sessions: it types each command, then prints what Blood printed.
 * Plays by itself while on screen; a click on a command plays that one and stops the auto-play.
 * Under reduced motion every command and its output are shown at once.
 */
export const BloodTerminal: React.FC<{
  steps: TermStep[];
  language: Lang;
  label: string;
  replayLabel: string;
  renderCopy: (text: string) => ReactNode;
}> = ({ steps, language, label, replayLabel, renderCopy }) => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [typed, setTyped] = useState(0);
  const [auto, setAuto] = useState(true);
  // without IntersectionObserver (old browsers, tests) treat it as on screen
  const [onScreen, setOnScreen] = useState(() => typeof IntersectionObserver === 'undefined');
  const [focusInside, setFocusInside] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const step = steps[active];
  const done = reduce || typed >= step.cmd.length;

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Type the active command, one character at a time
  useEffect(() => {
    if (reduce || !onScreen || typed >= step.cmd.length) return;
    const id = window.setTimeout(() => setTyped((n) => n + 1), TYPE_MS);
    return () => window.clearTimeout(id);
  }, [reduce, onScreen, typed, step.cmd.length]);

  // Then hold, and move on to the next one while auto-playing
  useEffect(() => {
    if (reduce || !auto || !onScreen || focusInside || !done) return;
    const id = window.setTimeout(() => {
      setActive((a) => (a + 1) % steps.length);
      setTyped(0);
    }, HOLD_MS);
    return () => window.clearTimeout(id);
  }, [reduce, auto, onScreen, focusInside, done, steps.length]);

  useEffect(() => {
    const b = bodyRef.current;
    if (b) b.scrollTop = b.scrollHeight;
  }, [active, typed]);

  const play = (i: number) => {
    setOnScreen(true); // the visitor just clicked it, so it is in view
    setAuto(false);
    setActive(i);
    setTyped(0);
  };

  // What the screen shows: under reduced motion the whole session, otherwise the steps up to the active one
  const shown = reduce ? steps.map((_, i) => i) : steps.map((_, i) => i).filter((i) => i <= active);

  return (
    <div
      ref={rootRef}
      className="bt"
      onFocus={() => setFocusInside(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusInside(false);
      }}
    >
      <div className="bt-rig">
        <div className="bt-window">
          <div className="bt-bar">
            <i />
            <i />
            <i />
            <span className="bt-title">root@blood-sandbox: {reduce ? '/work' : step.cwd}</span>
          </div>
          {/* The list below carries the same commands for screen readers; this is the visual replay */}
          <div ref={bodyRef} className="bt-body" aria-hidden="true">
            {shown.map((i) => {
              const s = steps[i];
              const current = !reduce && i === active;
              const cmd = current ? s.cmd.slice(0, typed) : s.cmd;
              const showOut = !current || done;
              return (
                <div key={i} className="bt-block">
                  <div className="bt-line">
                    <span className="bt-prompt">{s.cwd} $</span> {cmd}
                    {current && !done && <span className="bt-caret" />}
                  </div>
                  {showOut &&
                    s.out.map((line, j) => (
                      <div key={j} className={`bt-out ${s.cmd.startsWith('cat ') ? '' : outClass(line)}`}>
                        {s.cmd.startsWith('cat ') ? highlight(line) : line || '\u00a0'}
                      </div>
                    ))}
                </div>
              );
            })}
            {!reduce && done && (
              <div className="bt-line">
                {/* the idle prompt sits where the next command starts (e.g. inside hello/ after `cd hello`) */}
                <span className="bt-prompt">{(steps[active + 1] ?? step).cwd} $</span> <span className="bt-caret" />
              </div>
            )}
          </div>
        </div>
        <div className="bt-glow" aria-hidden="true" />
      </div>

      <ul className="blood-cmds bt-list" aria-label={label}>
        {steps.map((s, i) => (
          <li key={s.cmd} className="blood-cmd" data-active={!reduce && i === active}>
            {!reduce && (
              <button
                type="button"
                className="bt-play"
                aria-pressed={i === active}
                aria-label={`${replayLabel}: ${s.cmd}`}
                onClick={() => play(i)}
              >
                <Play className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
            <code>{s.cmd}</code>
            <span className="blood-cmd__note">{s.note[language]}</span>
            {renderCopy(s.cmd)}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BloodTerminal;
