import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { type BaselineComparison, improvementPercent } from '../../data/baselines';
import { tint } from '../../data/palette';

const ease = [0.2, 0.7, 0.2, 1] as const;

/**
 * Model vs baselines as horizontal bars that fill in once, when scrolled into view; the model's
 * row is drawn in the card colour and a chip says how much better it is than the best baseline.
 * Values are plain text in the list, so the bars are decoration only.
 */
export const BaselineBars: React.FC<{ data: BaselineComparison; fill: string; text: string; isDe?: boolean }> = ({
  data,
  fill,
  text,
  isDe = false,
}) => {
  const reduce = !!useReducedMotion();
  const max = Math.max(...data.rows.map((r) => r.value));
  const gain = improvementPercent(data);
  return (
    <figure className="rounded-xl border border-line bg-surface-2/30 p-3" lang={isDe ? 'en' : undefined}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-2.5">
        <span className="text-xs font-semibold text-fg">
          {data.metric}
          <span className="font-normal text-subtle"> · {data.lowerIsBetter ? 'lower is better' : 'higher is better'}</span>
        </span>
        {gain !== null && gain > 0 && (
          <motion.span
            initial={reduce ? false : { opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.35, delay: reduce ? 0 : 0.2 + data.rows.length * 0.12 + 0.35, ease }}
            className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold"
            style={{ color: text, background: tint(fill, 16) }}
          >
            {gain.toFixed(1)} % better
          </motion.span>
        )}
      </figcaption>
      <ul className="space-y-2">
        {data.rows.map((r, i) => (
          <li key={r.label} className="text-[11px]">
            <div className="flex items-baseline justify-between gap-3">
              <span className={`truncate ${r.ours ? 'font-semibold text-fg' : 'text-muted'}`} title={r.label}>
                {r.label}
              </span>
              <span className={`shrink-0 whitespace-nowrap font-mono tabular-nums ${r.ours ? 'font-semibold text-fg' : 'text-muted'}`}>
                {r.value.toFixed(data.decimals)} <span className="text-subtle">{data.unit}</span>
              </span>
            </div>
            <span className="mt-1 relative block h-2 rounded-full bg-surface-2 overflow-hidden" aria-hidden="true">
              <motion.span
                className="absolute inset-y-0 left-0 rounded-full origin-left"
                style={{ width: `${(r.value / max) * 100}%`, background: r.ours ? fill : tint(fill, 38) }}
                initial={reduce ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.7, delay: reduce ? 0 : 0.15 + i * 0.12, ease }}
              />
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[11px] text-subtle">{data.note}</p>
    </figure>
  );
};
