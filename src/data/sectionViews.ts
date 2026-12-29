/**
 * Sections that moved from the showcase page to the Classic view (2026-12-29 clean-up). A jump to one of
 * these ids (command palette, chatbot, deep link) switches to the Classic view first.
 */
export const CLASSIC_SECTION_IDS = new Set<string>([
  'recruiter-fast-track',
  'cs-playground',
  'learning-map',
  'research-visuals',
  'career-trajectory',
  'academic-reference',
  'observability',
  'tech-news',
]);

export type PortfolioView = 'showcase' | 'classic' | 'tracker';

/** The view that holds a section id ('contact' is the footer, present in every view). */
export const viewForSection = (id: string): PortfolioView | null =>
  CLASSIC_SECTION_IDS.has(id) ? 'classic' : id === 'contact' ? null : 'showcase';
