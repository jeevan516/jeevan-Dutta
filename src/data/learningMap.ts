/**
 * Learning map: Jeevan's learning journey drawn as a neural network.
 *
 * Layers are the bootcamp stages in the order they were taught, plus the personal LLM / agent
 * systems built on top of them. Nodes are real projects; an edge means the later project reuses a
 * tool from the earlier one (shared stack), so every connection can be checked in the project data.
 * Everything here is derived from journey.generated.json and the hand-written cards: no numbers
 * are typed in by hand.
 */
import { JOURNEY, CURATED_CARD_FOR_FOLDER } from './journey';
import { PROJECTS_DATA } from './portfolioData';
import { stageSwatch, type Swatch } from './palette';

export interface LearningNode {
  id: string;
  title: string;
  /** One-line result, shown in the tooltip. */
  result: string;
  layer: number;
  /** Lower-cased, normalised tools used by the project. */
  tools: string[];
  /** DOM id of the project card to jump to (may be filtered out of view). */
  cardId: string;
}

export interface LearningEdge {
  from: string;
  to: string;
  /** Tools the later project took over from the earlier one. */
  shared: string[];
}

export interface LearningLayer {
  name: string;
  nameDe: string;
  swatch: Swatch;
}

const AGENTS_STAGE = 'Tools & agents';

const LAYER_NAMES: { en: string; de: string; stage: string }[] = [
  { en: 'Python foundations', de: 'Python-Grundlagen', stage: 'Python foundations' },
  { en: 'APIs & cloud', de: 'APIs & Cloud', stage: 'APIs & cloud' },
  { en: 'Data engineering', de: 'Data Engineering', stage: 'Data engineering' },
  { en: 'Machine learning', de: 'Machine Learning', stage: 'Machine learning' },
  { en: 'MLOps & deployment', de: 'MLOps & Deployment', stage: 'MLOps & deployment' },
  { en: 'LLMs, RAG & agents', de: 'LLMs, RAG & Agenten', stage: AGENTS_STAGE },
];

export const LEARNING_LAYERS: LearningLayer[] = LAYER_NAMES.map((l) => ({
  name: l.en,
  nameDe: l.de,
  swatch: stageSwatch(l.stage),
}));

/** Personal systems built after the bootcamp stages (cards in portfolioData.ts). */
const AGENT_CARD_IDS = ['prompt-e', 'langchain-examples', 'rag-lab', 'warden', 'bae-assistant', 'job-search-portal'];

const norm = (tool: string) =>
  tool
    .toLowerCase()
    .replace(/\s+compose$/, '')
    .replace(/^postgres$/, 'postgresql')
    .trim();

const journeyNodes: LearningNode[] = [...JOURNEY.projects]
  .sort((a, b) => (a.startDate ?? '9999').localeCompare(b.startDate ?? '9999'))
  .map((j) => ({
    id: j.id,
    title: j.title,
    result: j.headline,
    layer: Math.max(0, LAYER_NAMES.findIndex((l) => l.stage === j.stage)),
    tools: [...new Set(j.stack.map(norm))],
    cardId: `project-card-${CURATED_CARD_FOR_FOLDER[j.folder] ?? j.id}`,
  }));

const agentNodes: LearningNode[] = AGENT_CARD_IDS.flatMap((id) => {
  const p = PROJECTS_DATA.find((x) => x.id === id);
  if (!p) return [];
  return [{
    id: p.id,
    title: p.title.split(':')[0],
    result: p.impact ?? p.tagline,
    layer: LAYER_NAMES.length - 1,
    tools: [...new Set(p.tags.map(norm))],
    cardId: `project-card-${p.id}`,
  }];
});

export const LEARNING_NODES: LearningNode[] = [...journeyNodes, ...agentNodes];

/** Each project links to the (at most two) earlier-stage projects it shares the most tools with. */
export const LEARNING_EDGES: LearningEdge[] = LEARNING_NODES.flatMap((node) => {
  if (node.layer === 0) return [];
  return LEARNING_NODES.filter((prev) => prev.layer < node.layer)
    .map((prev) => ({ prev, shared: prev.tools.filter((t) => node.tools.includes(t)) }))
    .filter((c) => c.shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length || b.prev.layer - a.prev.layer)
    .slice(0, 2)
    .map((c) => ({ from: c.prev.id, to: node.id, shared: c.shared }));
});

/** Distinct tools in use after each layer (cumulative): the map's honest "training curve". */
export const TOOLS_AFTER_LAYER: number[] = LEARNING_LAYERS.map((_, i) =>
  new Set(LEARNING_NODES.filter((n) => n.layer <= i).flatMap((n) => n.tools)).size,
);

export const PROJECTS_AFTER_LAYER: number[] = LEARNING_LAYERS.map((_, i) =>
  LEARNING_NODES.filter((n) => n.layer <= i).length,
);
