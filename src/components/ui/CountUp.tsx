import React, { useRef } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

interface CountUpProps {
  /** Final number shown. */
  to?: number;
  /** Or the exact text to show (e.g. "1,404" from data); its digits roll, other characters stay. */
  text?: string;
  /** Text after the number, e.g. "%" or "+". */
  suffix?: string;
  prefix?: string;
  /** Seconds the slowest wheel takes to roll into place. */
  duration?: number;
  /** Decimal places shown (e.g. 3 for 0.852). */
  decimals?: number;
  className?: string;
}

export type WheelPart = { kind: 'digit'; value: number } | { kind: 'text'; value: string };

/** Splits the displayed value into digit wheels and plain characters ("0.852" -> 0 . 8 5 2). */
export function wheelParts(text: string): WheelPart[] {
  return [...text].map((ch) =>
    ch >= '0' && ch <= '9' ? { kind: 'digit', value: Number(ch) } : { kind: 'text', value: ch },
  );
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Rolls each digit into place like an odometer the first time it scrolls into view (the digit wheels idea
 * from blood-lang.org, in JD colours). Shows the final value at once under reduced motion.
 */
export const CountUp: React.FC<CountUpProps> = ({ to = 0, text: fixedText, suffix = '', prefix = '', duration = 1.2, decimals = 0, className }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const text = fixedText ?? `${prefix}${decimals ? to.toFixed(decimals) : String(to)}${suffix}`;
  const parts = wheelParts(text);
  const digitCount = parts.filter((p) => p.kind === 'digit').length;
  let digitIndex = 0;

  return (
    <span ref={ref} className={className}>
      {/* Screen readers get the final value only */}
      <span className="jd-visually-hidden">{text}</span>
      {reduce ? (
        <span aria-hidden="true">{text}</span>
      ) : (
        <span aria-hidden="true" className="jd-wheels">
          {parts.map((p, i) => {
            if (p.kind === 'text') return <span key={i}>{p.value}</span>;
            // later digits roll a little longer, so the number settles from left to right
            const k = digitCount > 1 ? digitIndex / (digitCount - 1) : 1;
            digitIndex += 1;
            const style = {
              transform: `translateY(${inView ? -p.value : 0}em)`,
              transitionDuration: `${Math.round(duration * (0.65 + 0.35 * k) * 1000)}ms`,
            };
            return (
              <span key={i} className="jd-wheel">
                <span className="jd-wheel__strip" style={style}>
                  {DIGITS.map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </span>
              </span>
            );
          })}
        </span>
      )}
    </span>
  );
};
