import React, { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

interface CountUpProps {
  /** Final number shown. */
  to: number;
  /** Text after the number, e.g. "%" or "+". */
  suffix?: string;
  prefix?: string;
  duration?: number;
  /** Decimal places kept while counting (e.g. 3 for 0.852). */
  decimals?: number;
  className?: string;
}

/** Counts from 0 to `to` the first time it scrolls into view; shows the final value at once under reduced motion. */
export const CountUp: React.FC<CountUpProps> = ({ to, suffix = '', prefix = '', duration = 1.2, decimals = 0, className }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : 0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setValue(to);
      return;
    }
    const controls = animate(0, to, {
      duration,
      ease: [0.2, 0.7, 0.2, 1],
      onUpdate: (v) => setValue(decimals ? Number(v.toFixed(decimals)) : Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduce, to, duration, decimals]);

  return (
    <span ref={ref} className={className}>
      {/* Screen readers get the final value only, not every frame */}
      <span aria-hidden="true">
        {prefix}
        {decimals ? value.toFixed(decimals) : value}
        {suffix}
      </span>
      <span className="jd-visually-hidden">
        {prefix}
        {decimals ? to.toFixed(decimals) : to}
        {suffix}
      </span>
    </span>
  );
};
