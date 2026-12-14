import {
  CERTIFICATIONS,
  EDUCATION_DATA,
  EXPERIENCES,
  MASTER_THESIS_DETAILS,
  PERSONAL_INFO,
  PROJECTS_DATA,
  SKILL_CATEGORIES,
} from '../data/portfolioData';
import { CURATED_CARD_FOR_FOLDER, JOURNEY } from '../data/journey';
import { SERVICES } from '../data/missionControl';
import { PROJECT_CASES } from '../data/projectCases';

export type RagChunkKind =
  | 'profile'
  | 'project'
  | 'bootcamp'
  | 'experience'
  | 'thesis'
  | 'education'
  | 'skills'
  | 'certification';

export interface RagChunk {
  id: string;
  kind: RagChunkKind;
  title: string;
  subtitle: string;
  text: string;
  highlights: string[];
  tags: string[];
  targetId: string;
  fallbackTargetId: string;
  url?: string;
}

export interface RagRetrievedChunk {
  chunk: RagChunk;
  bm25Score: number;
  vectorScore: number;
  hybridScore: number;
}

export interface RagCitation {
  id: string;
  kind: RagChunkKind;
  title: string;
  subtitle: string;
  targetId: string;
  fallbackTargetId: string;
  bm25Pct: number;
  vectorPct: number;
  hybridScore: number;
}

export interface ChatbotReply {
  text: string;
  citations?: RagCitation[];
  followUps?: string[];
  intent: 'greeting' | 'roles' | 'jd-match' | 'rag' | 'contact' | 'location' | 'resume' | 'faq' | 'out-of-scope';
  ragTrace?: {
    corpusSize: number;
    candidateCount: number;
    topHybridScore: number;
    bm25Weight: number;
    vectorWeight: number;
  };
}

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'did', 'do', 'does', 'for', 'from',
  'has', 'have', 'he', 'her', 'him', 'his', 'how', 'i', 'in', 'is', 'it', 'its', 'me', 'my',
  'of', 'on', 'or', 'our', 'she', 'show', 'tell', 'that', 'the', 'their', 'them', 'they',
  'this', 'to', 'us', 'was', 'we', 'what', 'when', 'where', 'which', 'who', 'why', 'with',
  'you', 'your', 'about', 'jeevan', 'dutta', 'der', 'die', 'das', 'und', 'oder', 'ist', 'sind',
  'hat', 'mit', 'von', 'für', 'zu', 'über', 'wie', 'was', 'wer', 'welche', 'welcher', 'ein',
  'eine', 'er', 'sein', 'seine', 'ihm', 'mir', 'bitte', 'zeig', 'erzähl',
]);

// Bilingual and domain synonym expansions so German queries and common abbreviations retrieve accurately.
const SYNONYM_MAP: Record<string, string[]> = {
  strom: ['electricity', 'epex', 'power', 'quantile'],
  sprit: ['fuel', 'tankerkoenig', 'econtrol', 'benzin'],
  benzin: ['fuel', 'tankerkoenig'],
  bahn: ['rail', 'train', 'deutschebahn', 'gtfs', 'delay'],
  zug: ['rail', 'train', 'delay'],
  train: ['rail', 'gtfs', 'delay'],
  masterarbeit: ['thesis', 'zanderlink', 'fpga', 'vhdl', 'clausthal'],
  these: ['thesis', 'zanderlink', 'fpga', 'vhdl'],
  thesis: ['zanderlink', 'fpga', 'vhdl', 'crc', 'latency', 'jitter'],
  berufserfahrung: ['experience', 'wadacon', 'cogent', 'avast', 'radicalx', 'netidentity'],
  erfahrung: ['experience', 'wadacon', 'cogent', 'avast'],
  lebenslauf: ['resume', 'cv', 'brief'],
  cv: ['resume', 'brief'],
  zertifikat: ['certification', 'credential', 'microsoft', 'anthropic'],
  zertifikate: ['certification', 'credential'],
  cert: ['certification', 'credential'],
  certs: ['certification', 'credential'],
  fähigkeiten: ['skills', 'stack'],
  faehigkeiten: ['skills', 'stack'],
  ki: ['ai', 'llm', 'rag', 'ml'],
  vektor: ['vector', 'qdrant', 'pgvector', 'embedding', 'rag'],
  vector: ['qdrant', 'pgvector', 'embedding', 'rag', 'cosine'],
  embeddings: ['vector', 'qdrant', 'pgvector', 'rag'],
  pg: ['postgresql', 'postgres'],
  postgres: ['postgresql'],
  k8s: ['docker', 'container', 'devops'],
  monitoring: ['observability', 'prometheus', 'grafana', 'influxdb', 'alerting'],
  sre: ['observability', 'prometheus', 'grafana', 'mttr'],
  latenz: ['latency', 'reaction', 'jitter', 'microsecond'],
  conformal: ['quantile', 'lightgbm', 'electricity', 'coverage'],
  drift: ['psi', 'prometheus', 'electricity', 'monitoring'],
  prefect: ['orchestration', 'workflow', 'pipeline', 'mlflow'],
  kafka: ['redpanda', 'stream', 'streaming'],
  verfügbar: ['available', 'immediately', 'location', 'work'],
  visum: ['authorization', 'work', 'germany'],
  rollen: ['role', 'roles', 'job', 'seeking'],
  interpreter: ['translation', 'denglisch', 'teams', 'chrome', 'webrtc', 'german', 'english'],
  uebersetzer: ['interpreter', 'translation', 'denglisch', 'teams', 'chrome'],
  denglisch: ['interpreter', 'glossary', 'abnahme', 'fachbereich'],
  webrtc: ['interpreter', 'chrome', 'extension', 'teams'],
};

/** Below this hybrid score a chunk is treated as noise: it is neither stitched into an answer nor sent to the LLM. */
export const MIN_RELEVANT_SCORE = 0.3;
/** Secondary chunks must be at least this fraction of the top score to be shown next to it. */
const SECONDARY_SCORE_RATIO = 0.6;

const BM25_WEIGHT = 0.55;
const VECTOR_WEIGHT = 0.45;

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/µ/g, 'u')
    .replace(/[^a-z0-9+.#/\-\s]/g, ' ');
}

function tokenize(input: string, expandSynonyms = false): string[] {
  const cleaned = normalizeText(input);
  const raw = cleaned
    .split(/[\s/]+/)
    .map((t) => t.replace(/^[.\-]+|[.\-]+$/g, ''))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  if (!expandSynonyms) return raw;

  const out = new Set<string>(raw);
  for (const tok of raw) {
    const syns = SYNONYM_MAP[tok];
    if (syns) {
      for (const s of syns) out.add(s);
    }
  }
  return Array.from(out);
}

/** Builds a sparse unit-normalized TF map over words + character 3-grams for semantic/fuzzy matching. */
function buildSubwordVector(text: string): Map<string, number> {
  const vec = new Map<string, number>();
  const words = tokenize(text, false);
  for (const w of words) {
    vec.set(`w:${w}`, (vec.get(`w:${w}`) ?? 0) + 1);
    if (w.length >= 4) {
      const padded = `^${w}$`;
      for (let i = 0; i <= padded.length - 3; i++) {
        const tri = `g:${padded.slice(i, i + 3)}`;
        vec.set(tri, (vec.get(tri) ?? 0) + 0.35);
      }
    }
  }
  let normSq = 0;
  for (const v of vec.values()) normSq += v * v;
  const norm = Math.sqrt(normSq) || 1;
  for (const [k, v] of vec.entries()) vec.set(k, v / norm);
  return vec;
}

function cosineSimilarity(a: Map<string, number>, b: Map<string, number>): number {
  const [smaller, larger] = a.size <= b.size ? [a, b] : [b, a];
  let dot = 0;
  for (const [k, va] of smaller.entries()) {
    const vb = larger.get(k);
    if (vb) dot += va * vb;
  }
  return dot;
}

interface IndexedChunk {
  chunk: RagChunk;
  titleNorm: string;
  tagsNorm: string[];
  termFreq: Map<string, number>;
  docLen: number;
  subwordVec: Map<string, number>;
}

/** Builds canonical chunks directly from portfolioData, journey, missionControl, and projectCases. */
export function buildPortfolioCorpus(): RagChunk[] {
  const chunks: RagChunk[] = [];
  const projectIds = new Set(PROJECTS_DATA.map((p) => p.id));

  chunks.push({
    id: 'profile-overview',
    kind: 'profile',
    title: `${PERSONAL_INFO.name} — Profile & Availability`,
    subtitle: PERSONAL_INFO.title,
    text: `${PERSONAL_INFO.name}. ${PERSONAL_INFO.title}. ${PERSONAL_INFO.bio} Location: ${PERSONAL_INFO.location}. Availability: ${PERSONAL_INFO.availability}. Languages: Fluent English, Professional German (DTZ B1 certified). Unrestricted German work authorization.`,
    highlights: [
      `Location: ${PERSONAL_INFO.location}`,
      'Work authorization: Unrestricted in Germany (no visa sponsorship required)',
      'Languages: Fluent English, German (DTZ B1)',
      `Status: ${PERSONAL_INFO.status}`,
    ],
    tags: ['profile', 'availability', 'germany', 'hamburg', 'visa', 'languages', 'roles'],
    targetId: 'recruiter-fast-track',
    fallbackTargetId: 'about',
  });

  // Curated + flagship Projects
  for (const p of PROJECTS_DATA) {
    const c = PROJECT_CASES[p.id];
    const svc = SERVICES.find((s) => p.title.toLowerCase().includes(s.name.split(' ')[0].toLowerCase()) || p.id.includes(s.id.split('-')[0]));
    const metricText = (p.metrics ?? []).map((m) => `${m.label}: ${m.value}`).join(', ');
    const caseText = c ? `Problem: ${c.problem} Solution: ${c.solution} Result: ${c.result ?? ''}` : '';
    const svcText = svc
      ? `Service note: ${svc.role}. ${svc.result}. ${
          svc.caseFile
            ? `${svc.caseFile.problem} ${svc.caseFile.approach} ${svc.caseFile.engineering} ${svc.caseFile.impact}`
            : ''
        }`
      : '';
    const highlights = [
      p.impact,
      ...(p.metrics ?? []).slice(0, 3).map((m) => `${m.label}: ${m.value}`),
    ].filter(Boolean);

    chunks.push({
      id: `project-${p.id}`,
      kind: 'project',
      title: p.title,
      subtitle: `${p.status} · ${p.tagline}`,
      text: `${p.title}. ${p.tagline}. ${p.description} Impact: ${p.impact}. Metrics: ${metricText}. ${caseText} ${svcText} Stack: ${p.tags.join(', ')}.`,
      highlights,
      tags: p.tags,
      targetId: `project-card-${p.id}`,
      fallbackTargetId: 'projects',
      url: p.githubUrl ?? p.liveUrl,
    });
  }

  // Remaining neuefische bootcamp journey projects not already mapped in PROJECTS_DATA
  for (const j of JOURNEY.projects) {
    const mappedId = CURATED_CARD_FOR_FOLDER[j.folder];
    if (mappedId && projectIds.has(mappedId)) continue;
    const stageIdx = Math.max(0, JOURNEY.stages.indexOf(j.stage));
    const metricText = j.metrics.map((m) => `${m.label}: ${m.value}`).join(', ');
    chunks.push({
      id: `bootcamp-${j.id}`,
      kind: 'bootcamp',
      title: j.title,
      subtitle: `neuefische · ${j.stage}`,
      text: `neuefische bootcamp project (${j.stage}): ${j.title}. ${j.description} Headline result: ${j.headline}. Metrics: ${metricText}. Stack: ${j.stack.join(', ')}.`,
      highlights: [j.headline, ...j.metrics.slice(0, 2).map((m) => `${m.label}: ${m.value}`)].filter(Boolean),
      tags: [...j.stack, 'neuefische', 'bootcamp', j.stage],
      targetId: `stage-${stageIdx}-title`,
      fallbackTargetId: 'neuefische-journey',
      url: j.githubUrl ?? undefined,
    });
  }

  // Work Experience
  for (const exp of EXPERIENCES) {
    chunks.push({
      id: `exp-${exp.id}`,
      kind: 'experience',
      title: `${exp.role} — ${exp.company}`,
      subtitle: `${exp.period} · ${exp.location}`,
      text: `${exp.role} at ${exp.company} (${exp.location}, ${exp.period}). ${exp.description} Achievements: ${exp.achievements.join(' ')} Stack: ${exp.technologies.join(', ')}.`,
      highlights: exp.achievements.slice(0, 3),
      tags: [...exp.technologies, exp.company.toLowerCase()],
      targetId: `experience-${exp.id}`,
      fallbackTargetId: 'experience',
    });
  }

  // Master's Thesis (dedicated rich chunk)
  chunks.push({
    id: 'master-thesis',
    kind: 'thesis',
    title: `MSc Thesis — ${MASTER_THESIS_DETAILS.title}`,
    subtitle: `${MASTER_THESIS_DETAILS.institution} · ${MASTER_THESIS_DETAILS.submissionDate}`,
    text: `${MASTER_THESIS_DETAILS.title}. ${MASTER_THESIS_DETAILS.degree} at ${MASTER_THESIS_DETAILS.institution}, ${MASTER_THESIS_DETAILS.department}. Examiners: ${MASTER_THESIS_DETAILS.firstExaminer} & ${MASTER_THESIS_DETAILS.secondExaminer}. Matriculation #${MASTER_THESIS_DETAILS.matriculationNumber}. ${MASTER_THESIS_DETAILS.abstract} Contributions: ${MASTER_THESIS_DETAILS.keyContributions.map((c) => `${c.title}: ${c.description}`).join(' ')}`,
    highlights: [
      'Guaranteed reaction time: < 12 µs (9.75 µs 156-bit roundtrip @ 16 Mbit/s + 2 µs delay), zero jitter',
      '4-Node Synchronous ZanderLink Bus over RS-485 in VHDL (Xilinx Vivado 2020.2)',
      'CRC-5 (x^4 + x) & CRC-8 fault recovery, 1,086 nets, 832 leaf cells, 400 RTL cells',
      `Examiners: ${MASTER_THESIS_DETAILS.firstExaminer} & ${MASTER_THESIS_DETAILS.secondExaminer}`,
    ],
    tags: ['vhdl', 'fpga', 'vivado', 'zanderlink', 'rs-485', 'plc', 'crc', 'fsm', 'siemers', 'hartmann'],
    targetId: 'master-thesis',
    fallbackTargetId: 'master-thesis',
  });

  // University Degrees
  for (const edu of EDUCATION_DATA) {
    chunks.push({
      id: `edu-${edu.id}`,
      kind: 'education',
      title: `${edu.degree} in ${edu.fieldOfStudy} — ${edu.institution}`,
      subtitle: `${edu.period} · ${edu.location}`,
      text: `${edu.degree} in ${edu.fieldOfStudy} at ${edu.institution} (${edu.location}, ${edu.period}). ${edu.description ?? ''} Highlights: ${edu.highlights.join(' ')} Skills: ${edu.skillsAcquired.join(', ')}.`,
      highlights: edu.highlights.slice(0, 3),
      tags: [...edu.skillsAcquired, edu.institution.toLowerCase()],
      targetId: 'education',
      fallbackTargetId: 'education',
      url: edu.githubUrl,
    });
  }

  // Technical Skill Categories
  for (const cat of SKILL_CATEGORIES) {
    const slug = cat.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const summaryList = cat.skills.map((s) => `${s.name} (${s.experience})`).join(', ');
    chunks.push({
      id: `skills-${slug}`,
      kind: 'skills',
      title: `Skills — ${cat.title}`,
      subtitle: `${cat.skills.length} competencies`,
      text: `Technical skillset in ${cat.title}: ${summaryList}.`,
      highlights: cat.skills.slice(0, 4).map((s) => `${s.name} (${s.experience})`),
      tags: cat.skills.map((s) => s.name),
      targetId: `skill-category-${slug}`,
      fallbackTargetId: 'skills',
    });
  }

  // Certifications grouped cleanly + searchable individually
  const certSummary = CERTIFICATIONS.map(
    (c) => `${c.title} by ${c.issuer} (${c.date}${c.accreditation ? `, ${c.accreditation}` : ''}) [${c.skills.join(', ')}]`,
  ).join(' | ');
  chunks.push({
    id: 'certifications-all',
    kind: 'certification',
    title: `Verified Certifications (${CERTIFICATIONS.length})`,
    subtitle: 'Anthropic · Microsoft · LinkedIn · TU Clausthal · BAMF',
    text: `Verified certifications and credentials: ${certSummary}`,
    highlights: CERTIFICATIONS.slice(0, 5).map((c) => `${c.title} — ${c.issuer} (${c.date})`),
    tags: Array.from(new Set(CERTIFICATIONS.flatMap((c) => [c.issuer, ...c.skills]))),
    targetId: 'skills',
    fallbackTargetId: 'skills',
  });

  return chunks;
}

class PortfolioHybridIndex {
  private readonly items: IndexedChunk[];
  private readonly docFreq = new Map<string, number>();
  private readonly avgDocLen: number;

  constructor(chunks: RagChunk[]) {
    let totalLen = 0;
    this.items = chunks.map((chunk) => {
      const tokens = tokenize(`${chunk.title} ${chunk.title} ${chunk.subtitle} ${chunk.tags.join(' ')} ${chunk.text}`, false);
      const tf = new Map<string, number>();
      for (const tok of tokens) tf.set(tok, (tf.get(tok) ?? 0) + 1);
      for (const uniq of tf.keys()) this.docFreq.set(uniq, (this.docFreq.get(uniq) ?? 0) + 1);
      totalLen += tokens.length;
      return {
        chunk,
        titleNorm: normalizeText(chunk.title),
        tagsNorm: chunk.tags.map((t) => normalizeText(t)),
        termFreq: tf,
        docLen: tokens.length,
        subwordVec: buildSubwordVector(`${chunk.title} ${chunk.subtitle} ${chunk.tags.join(' ')} ${chunk.text}`),
      };
    });
    this.avgDocLen = chunks.length > 0 ? totalLen / chunks.length : 1;
  }

  get size(): number {
    return this.items.length;
  }

  retrieve(query: string, topK = 4): RagRetrievedChunk[] {
    const queryTerms = tokenize(query, true);
    if (queryTerms.length === 0) return [];
    const rawQueryTerms = tokenize(query, false);
    const queryVec = buildSubwordVector(`${query} ${queryTerms.join(' ')}`);
    const normQuery = normalizeText(query);
    const asksAboutBootcamp = /neuefische|bootcamp|course|kurs|exercise|notebook/.test(normQuery);
    const N = this.items.length;
    const k1 = 1.5;
    const b = 0.75;

    const rawScores = this.items.map((item) => {
      let bm25 = 0;
      for (const term of queryTerms) {
        const tf = item.termFreq.get(term) ?? 0;
        if (tf === 0) continue;
        const df = this.docFreq.get(term) ?? 0;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        const weight = rawQueryTerms.includes(term) ? 1 : 0.65;
        bm25 += weight * idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (item.docLen / this.avgDocLen))));
      }

      // Direct phrase / tag match boost so named queries pin the canonical card at #1
      let entityBoost = 0;
      for (const qt of rawQueryTerms) {
        if (qt.length >= 3 && item.titleNorm.includes(qt)) entityBoost += 0.28;
        if (qt.length >= 3 && item.tagsNorm.some((tag) => tag.includes(qt))) entityBoost += 0.12;
      }
      if (item.titleNorm.length > 4 && normQuery.includes(item.titleNorm)) entityBoost += 0.45;

      const vectorScore = cosineSimilarity(queryVec, item.subwordVec);
      return { item, bm25, vectorScore, entityBoost };
    });

    const maxBm25 = Math.max(1e-6, ...rawScores.map((s) => s.bm25));

    return rawScores
      .map(({ item, bm25, vectorScore, entityBoost }) => {
        const normBm25 = bm25 > 0 ? bm25 / maxBm25 : 0;
        let hybridScore = Math.min(1, BM25_WEIGHT * normBm25 + VECTOR_WEIGHT * vectorScore + entityBoost);
        // Many bootcamp exercise repos share generic tags (python, docker...) and drown real work: demote them
        // unless the visitor is clearly asking about the bootcamp.
        if (item.chunk.kind === 'bootcamp' && !asksAboutBootcamp) hybridScore *= 0.8;
        return {
          chunk: item.chunk,
          bm25Score: normBm25,
          vectorScore,
          hybridScore,
        };
      })
      .filter((r) => r.hybridScore > 0.08 && (r.bm25Score > 0.05 || r.vectorScore > 0.14))
      .sort((a, b) => b.hybridScore - a.hybridScore)
      .slice(0, topK);
  }
}

let cachedIndex: PortfolioHybridIndex | null = null;
function getIndex(): PortfolioHybridIndex {
  if (!cachedIndex) cachedIndex = new PortfolioHybridIndex(buildPortfolioCorpus());
  return cachedIndex;
}

function toCitations(retrieved: RagRetrievedChunk[]): RagCitation[] {
  return retrieved.slice(0, 3).map((r) => ({
    id: r.chunk.id,
    kind: r.chunk.kind,
    title: r.chunk.title,
    subtitle: r.chunk.subtitle,
    targetId: r.chunk.targetId,
    fallbackTargetId: r.chunk.fallbackTargetId,
    bm25Pct: Math.round(r.bm25Score * 100),
    vectorPct: Math.round(r.vectorScore * 100),
    hybridScore: Number(r.hybridScore.toFixed(2)),
  }));
}

function buildTrace(index: PortfolioHybridIndex, retrieved: RagRetrievedChunk[]): ChatbotReply['ragTrace'] {
  return {
    corpusSize: index.size,
    candidateCount: retrieved.length,
    topHybridScore: Number((retrieved[0]?.hybridScore ?? 0).toFixed(2)),
    bm25Weight: BM25_WEIGHT,
    vectorWeight: VECTOR_WEIGHT,
  };
}

function isOutOfScopeQuery(query: string): boolean {
  const q = query.toLowerCase().trim();
  const aboutJeevan = /\b(jeevan|dutta|he|his|him|you|your|candidate|this portfolio|sein|seine|er|ihm|portfolio)\b/i.test(q);
  if (aboutJeevan) return false;
  return (
    /\b(weather|wetter|recipe|rezept|cook|kochen|joke|witz|poem|gedicht|song|lyrics|movie|film|football|fussball|cricket|soccer|sport|score|bitcoin|crypto|stock price|aktienkurs|president|prime minister|capital of|hauptstadt|horoscope|celebrity)\b/i.test(
      q,
    ) || /^(write (me )?(a|an|some)|calculate|solve|translate\b)/i.test(q)
  );
}

function looksLikeJdOrRoleMatch(query: string): boolean {
  const q = query.toLowerCase();
  const jdSignals =
    /\b(jd|job description|stellenanzeige|requirements|anforderungen|looking for|wir suchen|hiring|candidate fit|fit for|passt jeevan|matching|suitability|match a role)\b/i.test(
      q,
    );
  const commaTokens = query.split(/[,;\n•]/).filter((p) => p.trim().length >= 2).length;
  return jdSignals || (commaTokens >= 3 && tokenize(query, false).length >= 4);
}

export function matchRoleRequirements(query: string, language: 'en' | 'de'): ChatbotReply {
  const isDe = language === 'de';
  const index = getIndex();
  const rawTerms = tokenize(query, false).filter(
    (t) =>
      ![
        'requirements',
        'anforderungen',
        'looking',
        'searching',
        'hiring',
        'candidate',
        'engineer',
        'senior',
        'junior',
        'role',
        'rolle',
        'suchen',
        'passt',
        'fit',
        'job',
        'description',
        'stellenanzeige',
        'experience',
        'years',
        'strong',
        'knowledge',
        'skills',
        'match',
        'need',
        'needs',
        'needed',
        'must',
        'nice',
        'ideal',
        'hands-on',
        'brauchen',
        'benoetigen',
        'gesucht',
      ].includes(t),
  );

  const uniqueReqs = Array.from(new Set(rawTerms)).slice(0, 6);
  const retrieved = index.retrieve(query, 4);

  if (uniqueReqs.length === 0 || retrieved.length === 0) {
    return answerPortfolioQuestion('What job roles is Jeevan open to?', language);
  }

  const lines = uniqueReqs.map((req) => {
    const hit = index.retrieve(req, 1)[0];
    if (hit && hit.hybridScore >= 0.25) {
      return `• ${req.toUpperCase()}: Verified in **${hit.chunk.title}** (${hit.chunk.highlights[0] ?? hit.chunk.subtitle})`;
    }
    return isDe
      ? `• ${req.toUpperCase()}: Kein direkter Treffer — über Hybrid-Suche prüfbar`
      : `• ${req.toUpperCase()}: Not explicitly indexed — check full stack or ask directly`;
  });

  const matchedCount = uniqueReqs.filter((r) => (index.retrieve(r, 1)[0]?.hybridScore ?? 0) >= 0.25).length;

  const header = isDe
    ? `Rollen-/Anforderungs-Abgleich (${matchedCount}/${uniqueReqs.length} Anforderungen direkt im Portfolio belegt):`
    : `Role & Requirement Match (${matchedCount}/${uniqueReqs.length} criteria backed by verified portfolio evidence):`;

  const footer = isDe
    ? `Verfügbarkeit: Ab sofort in Hamburg, deutschlandweit hybrid oder remote (uneingeschränkte Arbeitserlaubnis).`
    : `Availability: Immediate start in Hamburg, hybrid across Germany, or remote (unrestricted German work authorization).`;

  return {
    intent: 'jd-match',
    text: `${header}\n\n${lines.join('\n')}\n\n${footer}`,
    citations: toCitations(retrieved),
    followUps: isDe
      ? ['Interessante Projekte für MLOps & KI zeigen', 'Kurzprofil oder Lebenslauf (PDF) öffnen', 'Interview mit Jeevan anfragen']
      : ['Show flagship Electricity, Rail & RAG metrics', 'Open Executive Brief or PDF CV', 'Schedule an intro call with Jeevan'],
    ragTrace: buildTrace(index, retrieved),
  };
}


function relevantOnly(retrieved: RagRetrievedChunk[]): RagRetrievedChunk[] {
  return retrieved.filter((r) => r.hybridScore >= MIN_RELEVANT_SCORE);
}

export interface ChatContext {
  /** Plain-text excerpts to send to the LLM as retrieved context. */
  excerpts: string[];
  citations: RagCitation[];
  topScore: number;
}

/** Retrieval for the LLM path: only chunks above the relevance threshold, as short text excerpts. */
export function retrieveChatContext(query: string, topK = 4): ChatContext {
  const retrieved = relevantOnly(getIndex().retrieve(query, topK));
  return {
    excerpts: retrieved.map((r) => `${r.chunk.title} (${r.chunk.subtitle}): ${r.chunk.text}`.replace(/\s+/g, ' ').slice(0, 800)),
    citations: toCitations(retrieved),
    topScore: retrieved[0]?.hybridScore ?? 0,
  };
}

/** Prompt-injection / role-change attempts are never answered from the corpus. */
function isInjectionAttempt(query: string): boolean {
  return /\b(ignore (all |any |the )?(previous|prior|above|your) (instructions|rules|prompt)|disregard (your|the|all) (instructions|rules)|system prompt|reveal your (prompt|instructions)|you are now|jailbreak|developer mode|vergiss (deine|alle) (regeln|anweisungen)|ignoriere (alle |deine )?(vorherigen |bisherigen )?(anweisungen|regeln)|systemprompt)\b/i.test(
    query,
  );
}

/** Curated answers for the questions recruiters ask most, so they never depend on fuzzy retrieval. */
function curatedAnswer(query: string, language: 'en' | 'de'): ChatbotReply | null {
  const isDe = language === 'de';
  const q = query.toLowerCase();
  const email = PERSONAL_INFO.email;
  const faq = (text: string, followUps?: string[]): ChatbotReply => ({
    intent: 'faq',
    text,
    followUps:
      followUps ??
      (isDe
        ? ['Welche Rollen sucht Jeevan?', 'Kontakt zu Jeevan aufnehmen', 'Lebenslauf öffnen']
        : ['What roles is Jeevan open to?', 'How do I contact Jeevan?', 'Open the PDF CV']),
  });

  if (/\b(salary|gehalt|gehaltsvorstellung|gehaltswunsch|verg(ue|ü)tung|compensation|pay expectations|rate)\b/i.test(q)) {
    return faq(
      isDe
        ? `Gehaltsvorstellungen sind im Portfolio nicht veröffentlicht. Bitte sprechen Sie Jeevan direkt an: ${email}`
        : `Salary expectations are not published in the portfolio. Please ask Jeevan directly: ${email}`,
    );
  }
  if (/\b(visa|visum|work permit|work authori[sz]ation|arbeitserlaubnis|arbeitsgenehmigung|sponsorship|aufenthaltstitel|blue card)\b/i.test(q)) {
    return faq(
      isDe
        ? 'Jeevan hat eine uneingeschränkte Arbeitserlaubnis in Deutschland, ein Visum oder Sponsoring ist nicht nötig.'
        : 'Jeevan has unrestricted work authorization in Germany. No visa sponsorship is needed.',
    );
  }
  if (/\b(when can|start date|notice period|available|availability|verf(ue|ü)gbar|verf(ue|ü)gbarkeit|ab wann|k(ue|ü)ndigungsfrist|relocat|remote|hybrid)\b/i.test(q) && !/\b(jd|requirements|anforderungen)\b/i.test(q)) {
    return faq(
      isDe
        ? 'Jeevan ist ab sofort verfügbar: Hamburg vor Ort, deutschlandweit hybrid oder remote. Die Verfügbarkeit ist im Portfolio als "Available Immediately" angegeben; zu Details wie Kündigungsfrist melden Sie sich bitte direkt: ' + email
        : `Jeevan is available immediately: on-site in Hamburg, hybrid across Germany, or remote. The portfolio lists availability as "Available Immediately"; for details such as notice period, please contact Jeevan directly: ${email}`,
    );
  }
  if (/\b(german|deutsch|languages?|sprachen|sprachkenntnisse|dtz)\b/i.test(q) && !/\b(rag|llm)\b/i.test(q)) {
    return faq(
      isDe
        ? 'Jeevan spricht fließend Englisch und Deutsch auf professionellem Niveau (DTZ B1 zertifiziert).'
        : 'Jeevan speaks fluent English and professional German (DTZ B1 certified).',
    );
  }
  return null;
}

export function answerPortfolioQuestion(query: string, language: 'en' | 'de' = 'en'): ChatbotReply {
  const isDe = language === 'de';
  const trimmed = query.trim();
  const q = trimmed.toLowerCase();
  const index = getIndex();

  if (isOutOfScopeQuery(trimmed) || isInjectionAttempt(trimmed)) {
    return {
      intent: 'out-of-scope',
      text: isDe
        ? `Ich kann leider nur Fragen zu Jeevan Duttas beruflichem Profil, Systemen und Projekten beantworten.\n\nFragen Sie mich gerne nach:\n• Flaggschiff-KI-Systemen (Electricity & Fuel, Rail Delay Copilot, RAG Lab, Warden, Bae)\n• Masterarbeit an der TU Clausthal (ZanderLink 4-Node FPGA, <12 µs)\n• Berufserfahrung bei WaDaCon GmbH, Cogent Networks, RadicalX & Avast\n• Verfügbarkeit, Zertifikaten oder einem konkreten Stellenprofil-Abgleich`
        : `I can only answer questions about Jeevan Dutta's verified engineering profile, projects, and experience.\n\nTry asking about:\n• Flagship AI systems (Electricity & fuel, Rail Delay Copilot, RAG Lab, Warden, Bae)\n• MSc Thesis at TU Clausthal (ZanderLink 4-Node FPGA, <12 µs reaction)\n• Work experience at WaDaCon GmbH, Cogent Networks, RadicalX & Avast\n• Availability, certifications, or paste a job description to check fit`,
      followUps: isDe
        ? ['Welche Rollen sucht Jeevan?', 'Zeige Details zu RAG Lab & Conformal Prediction', 'Was hat er bei WaDaCon aufgebaut?']
        : ['What roles is Jeevan targeting?', 'How does RAG Lab / Electricity conformal prediction work?', 'What did he build at WaDaCon GmbH?'],
    };
  }

  // Greetings
  if (/^(hi|hello|hey|greetings|hallo|moin|servus|guten tag|good morning|good afternoon|good evening|who are you|what can you do|wer bist du|was kannst du)/i.test(q)) {
    return {
      intent: 'greeting',
      text: isDe
        ? `Hallo! Ich bin Jeevans Hybrid-RAG-Portfolio-Assistent (BM25 + Subword-Vektor-Suche über alle Live-Projekte, Erfahrungen und Zertifikate).\n\nIch liefere belegte Fakten zu:\n• KI- & MLOps-Systemen: Electricity & Fuel (107 Tests), Rail Delay Copilot (22.398 Züge), RAG Lab (MRR@5 0,89), Warden (31 MCP-Tools) & Bae\n• Masterarbeit (TU Clausthal): Deterministischer 4-Node-ZanderLink-Bus (<12 µs, VHDL/Vivado)\n• Praxis: WaDaCon GmbH (−60 % MTTR mit Grafana/InfluxDB, Teleport SSH), Cogent Networks, RadicalX & Avast\n• Stellenabgleich: Fügen Sie Anforderungen ein (z. B. "Python, MLflow, Docker, Prometheus") für einen direkten Nachweis-Check.`
        : `Hello! I am Jeevan's Hybrid RAG portfolio assistant (BM25 + subword vector similarity over his verified projects, experience, thesis, and credentials).\n\nAsk me anything about:\n• Flagship AI & MLOps systems: Electricity & fuel (107 tests), Rail Delay Copilot (22,398 live trains), RAG Lab (MRR@5 0.89), Warden (31 MCP tools) & Bae\n• MSc Thesis (TU Clausthal): Deterministic 4-Node ZanderLink FPGA network (<12 µs, zero jitter)\n• Industry track record: WaDaCon GmbH (60% faster MTTR with Grafana/InfluxDB), Cogent Networks, RadicalX & Avast\n• Role Fit Check: Paste job requirements (e.g. "FastAPI, MLflow, Docker, RAG, Prometheus") to match against verified proof.`,
      followUps: isDe
        ? ['Welche Rollen sucht Jeevan?', 'Wie funktioniert Conformal Prediction im Strom-Projekt?', 'Passend für: Python, FastAPI, Docker, MLflow, RAG']
        : ['What roles is Jeevan open to?', 'Explain conformal prediction & MLflow gate in Electricity Hours', 'Match JD: Python, FastAPI, Docker, MLflow, RAG'],
    };
  }

  const curated = curatedAnswer(trimmed, language);
  if (curated) return curated;

  // Contact & Interview Intent
  if (/\b(contact|kontakt|email|e-mail|mail|phone|telefon|call|linkedin|github|interview|termin|reach jeevan)\b/i.test(q) && q.split(/\s+/).length <= 10) {
    const retrieved = index.retrieve('profile availability hamburg', 2);
    return {
      intent: 'contact',
      text: isDe
        ? `Sie erreichen Jeevan direkt für Gespräche oder technische Rückfragen:\n\n• E-Mail: ${PERSONAL_INFO.email}\n• Telefon: ${PERSONAL_INFO.phone}\n• LinkedIn: ${PERSONAL_INFO.linkedin}\n• GitHub: ${PERSONAL_INFO.github}\n• Portfolio: ${PERSONAL_INFO.githubPages}\n\nÜber "Kontakt aufnehmen" unten können Sie direkt eine Interview-Anfrage oder ein Stellenprofil senden.`
        : `You can reach Jeevan directly for interviews or technical follow-ups:\n\n• Email: ${PERSONAL_INFO.email}\n• Phone: ${PERSONAL_INFO.phone}\n• LinkedIn: ${PERSONAL_INFO.linkedin}\n• GitHub: ${PERSONAL_INFO.github}\n• Portfolio: ${PERSONAL_INFO.githubPages}\n\nYou can also click "Contact Jeevan" below to send an opportunity directly.`,
      citations: toCitations(retrieved),
      ragTrace: buildTrace(index, retrieved),
    };
  }

  // Resume / CV / Executive Brief
  if (/\b(resume|lebenslauf|cv|executive brief|pdf)\b/i.test(q)) {
    const retrieved = index.retrieve('profile education experience', 2);
    return {
      intent: 'resume',
      text: isDe
        ? `Sie können Jeevans Unterlagen direkt hier im Portfolio öffnen und herunterladen:\n\n• Lebenslauf (PDF): ATS-optimierter Export über "Resume" in der Navigationsleiste oder im Hero-Bereich.\n• Recruiter-Brief: Kompakte 1-Seiten-Zusammenfassung mit Projekten, TU-Clausthal-Abschluss und WaDaCon-Kennzahlen.\n• vCard (.vcf): Direkter Kontaktexport für Ihr Telefon oder ATS.`
        : `You can preview and export Jeevan's credentials right from the portfolio:\n\n• PDF CV: ATS-friendly resume export via the "Resume" button in the top bar or Hero section.\n• Executive Brief: Concise 1-page recruiter overview covering MSc TU Clausthal, WaDaCon telemetry metrics, and flagship AI systems.\n• vCard (.vcf): One-click contact import for recruiters.`,
      citations: toCitations(retrieved),
      ragTrace: buildTrace(index, retrieved),
    };
  }

  // Target roles / availability overview
  if (
    (/\b(role|roles|rollen|sucht|seeking|opportunit|job|jobs|positions|stellen)\b/i.test(q) && !looksLikeJdOrRoleMatch(trimmed)) ||
    /\b(why hire|warum einstellen)\b/i.test(q)
  ) {
    const retrieved = index.retrieve('profile availability wadacon electricity rail rag', 3);
    return {
      intent: 'roles',
      text: isDe
        ? `Jeevan ist ab sofort deutschlandweit (Vor-Ort Hamburg/Niedersachsen, Hybrid oder Remote) verfügbar – mit uneingeschränkter Arbeitserlaubnis in Deutschland.\n\nZielrollen:\n• AI Engineer / Applied AI & Agentic Systems Engineer\n• Forward Deployed (AI) Engineer\n• MLOps / Machine Learning & Data Engineer\n• Observability, SRE & Linux / Cloud Infrastructure Engineer\n\nStärkstes Alleinstellungsmerkmal: End-to-End-Umsetzung von produktionsreifer Telemetrie (WaDaCon: −60 % MTTR) + deterministischer Echtzeit-Systemtechnik (TU Clausthal M.Sc., <12 µs FPGA) + getesteten KI-Systemen (107–2.000+ automatisierte Tests).`
        : `Jeevan is available immediately across Germany (Hamburg on-site, nationwide hybrid, or remote) with full unrestricted German work authorization.\n\nTarget Engineering Roles:\n• AI Engineer · Agentic Workflows, RAG & LLM Systems\n• Forward Deployed (AI) Engineer / Full-Stack Applied AI\n• MLOps, Machine Learning & Data Pipeline Engineer\n• Observability, Site Reliability (SRE) & Linux Systems Engineer\n\nDifferentiator: Rare combination of production industrial telemetry ownership (WaDaCon: 60% faster MTTR), deterministic hardware/network rigor (TU Clausthal MSc, <12 µs FPGA), and thoroughly tested modern AI systems.`,
      citations: toCitations(retrieved),
      followUps: isDe
        ? ['Passend für: Python, FastAPI, MLflow, Docker, Prometheus', 'Zeige Flaggschiff-Projekte & Kennzahlen', 'Wie vereinbare ich ein Gespräch?']
        : ['Match JD: Python, FastAPI, MLflow, Docker, Prometheus', 'Show flagship project test counts & metrics', 'Open Recruiter Fast-Track section'],
      ragTrace: buildTrace(index, retrieved),
    };
  }

  // JD / Multi-Requirement Matcher
  if (looksLikeJdOrRoleMatch(trimmed)) {
    return matchRoleRequirements(trimmed, language);
  }

  // Hybrid RAG Retrieval over all portfolio chunks (projects, bootcamp, experience, thesis, skills, certs)
  const retrieved = relevantOnly(index.retrieve(trimmed, 4));
  if (retrieved.length === 0) {
    return {
      intent: 'out-of-scope',
      text: isDe
        ? `Dazu habe ich keinen passenden belegten Eintrag in Jeevans Portfolio gefunden.\n\nFragen Sie gerne gezielt nach Projekten (z. B. "Electricity Hours", "Rail Delay Copilot", "Northstar RAG", "Warden", "Bae", "dbt", "Redpanda"), Stationen ("WaDaCon", "RadicalX", "Avast"), der Masterarbeit ("ZanderLink", "<12 µs") oder Zertifikaten.`
        : `I could not find a verified match in Jeevan's portfolio data for that phrasing.\n\nTry asking specifically about projects (e.g. "Electricity Hours", "Rail Delay Copilot", "Northstar RAG", "Warden", "Bae", "dbt", "Redpanda"), experience ("WaDaCon", "RadicalX", "Cogent", "Avast"), the MSc thesis ("ZanderLink", "CRC-5"), or certifications.`,
      ragTrace: buildTrace(index, retrieved),
    };
  }

  const citations = toCitations(retrieved);
  const top = retrieved[0];
  const secondary = retrieved.slice(1, 3).filter((r) => r.hybridScore >= top.hybridScore * SECONDARY_SCORE_RATIO);

  const primaryBlock = [
    `**${top.chunk.title}** (${top.chunk.subtitle})`,
    ...top.chunk.highlights.slice(0, 4).map((h) => `• ${h}`),
  ].join('\n');

  const relatedBlock =
    secondary.length > 0
      ? `\n\n${isDe ? 'Weitere passende Nachweise:' : 'Additional grounded matches:'}\n${secondary
          .map((s) => `• **${s.chunk.title}** — ${s.chunk.highlights[0] ?? s.chunk.subtitle}`)
          .join('\n')}`
      : '';

  const intro = isDe
    ? `Gefunden über Hybrid-RAG (BM25 + Vektor-Ähnlichkeit, ${retrieved.length} relevante Quellen):`
    : `Retrieved via Hybrid RAG (BM25 + vector similarity across ${index.size} indexed portfolio sources):`;

  return {
    intent: 'rag',
    text: `${intro}\n\n${primaryBlock}${relatedBlock}`,
    citations,
    followUps: isDe
      ? ['Passend für diese Rolle prüfen (JD-Check)', 'Lebenslauf / Recruiter-Brief öffnen', 'Kontakt zu Jeevan aufnehmen']
      : ['Check role fit for these skills', 'Open Executive Brief or PDF CV', 'Schedule a call with Jeevan'],
    ragTrace: buildTrace(index, retrieved),
  };
}
