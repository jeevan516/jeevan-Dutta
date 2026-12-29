import { describe, expect, it } from 'vitest';
import { CLASSIC_SECTION_IDS, viewForSection } from '../src/data/sectionViews';

describe('section views', () => {
  it('routes moved deep-dive sections to the Classic view', () => {
    for (const id of ['recruiter-fast-track', 'cs-playground', 'observability', 'tech-news']) {
      expect(CLASSIC_SECTION_IDS.has(id)).toBe(true);
      expect(viewForSection(id)).toBe('classic');
    }
  });

  it('keeps the proof sections and project cards on the showcase page', () => {
    for (const id of ['projects', 'experience', 'skills', 'mission-control', 'blood', 'master-thesis', 'project-card-rag-lab']) {
      expect(viewForSection(id)).toBe('showcase');
    }
    expect(viewForSection('contact')).toBeNull();
  });
});
