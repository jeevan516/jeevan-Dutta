import { describe, expect, it } from 'vitest';
import { BASELINES, improvementPercent } from '../src/data/baselines';
import { PROJECTS_DATA } from '../src/data/portfolioData';

describe('model vs baseline bars', () => {
  it('matches the improvements written in the project notes', () => {
    expect(improvementPercent(BASELINES['rail-delay-copilot'])).toBe(10.8);
    expect(improvementPercent(BASELINES['electricity-hours'])).toBe(26.1);
  });

  it('has exactly one model row and at least one baseline per comparison', () => {
    for (const [id, c] of Object.entries(BASELINES)) {
      expect(c.rows.filter((r) => r.ours).length, id).toBe(1);
      expect(c.rows.filter((r) => !r.ours).length, id).toBeGreaterThan(0);
    }
  });

  it('only names projects that have a card', () => {
    const ids = new Set(PROJECTS_DATA.map((p) => p.id));
    for (const id of Object.keys(BASELINES)) expect(ids.has(id), id).toBe(true);
  });

  it('returns null when there is no baseline', () => {
    expect(improvementPercent({ ...BASELINES['electricity-hours'], rows: [{ label: 'm', value: 1, ours: true }] })).toBeNull();
  });
});
