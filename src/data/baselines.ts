/**
 * Model vs simple baselines, shown as animated bars on a project card.
 *
 * Keyed by project id (journey ids "nf-*" or card ids in portfolioData.ts). Real numbers only,
 * from ~/Projects/project-notes/notes/<folder>.md. When a project is re-run, update its numbers here.
 */
export interface BaselineRow {
  label: string;
  value: number;
  /** the project's own model; the others are baselines */
  ours?: boolean;
}

export interface BaselineComparison {
  metric: string;
  unit: string;
  /** error metrics: smaller is better */
  lowerIsBetter: boolean;
  decimals: number;
  note: string;
  rows: BaselineRow[];
}

export const BASELINES: Record<string, BaselineComparison> = {
  'rail-delay-copilot': {
    metric: 'Delay forecast error (MAE)',
    unit: 'min',
    lowerIsBetter: true,
    decimals: 2,
    note: 'Planner model tested on November 2026, 281,254 stops',
    rows: [
      { label: 'Planner model', value: 2.96, ours: true },
      { label: 'On time as planned', value: 3.32 },
      { label: 'Historical average', value: 3.38 },
    ],
  },
  'electricity-hours': {
    metric: 'Day-ahead price error (MAE)',
    unit: 'EUR/MWh',
    lowerIsBetter: true,
    decimals: 2,
    note: '16-week backtest, 112 days',
    rows: [
      { label: 'LightGBM forecast', value: 37.08, ours: true },
      { label: 'Same as today', value: 50.19 },
      { label: 'Same as last week', value: 80.35 },
    ],
  },
};

/** How much better the model is than the best baseline, in percent (one decimal). */
export function improvementPercent(c: BaselineComparison): number | null {
  const ours = c.rows.find((r) => r.ours);
  const base = c.rows.filter((r) => !r.ours).map((r) => r.value);
  if (!ours || base.length === 0) return null;
  const best = c.lowerIsBetter ? Math.min(...base) : Math.max(...base);
  const gain = c.lowerIsBetter ? (best - ours.value) / best : (ours.value - best) / best;
  return Math.round(gain * 1000) / 10;
}
