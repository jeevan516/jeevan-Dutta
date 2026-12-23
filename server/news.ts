/**
 * Pure helpers for the Express server (server.ts): input cleaning and the tech-news source.
 * Kept free of Express and the Gemini SDK so they can be unit-tested and reused
 * when another news provider is added.
 */
import { CURATED_TECH_NEWS, TechNewsArticle } from '../src/services/techNewsData.js';

export const VALID_NEWS_CATEGORIES = new Set(['all', 'ai', 'cloud', 'iot', 'chips', 'security']);

/** Default Gemini model for grounded news; override with GEMINI_MODEL. */
export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';

export function isSafeHttpUrl(url: unknown): url is string {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeTrackerField(value: unknown, fallback: string, maxLen = 50): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/[\x00-\x1F\x7F<>]/g, '').trim().slice(0, maxLen);
  return cleaned || fallback;
}

/** Constrain the `category` and `query` query-string parameters to safe values. */
export function normalizeNewsParams(rawCategory: unknown, rawQuery: unknown): { category: string; query: string } {
  const cat = typeof rawCategory === 'string' ? rawCategory.slice(0, 30) : 'all';
  const q = typeof rawQuery === 'string' ? rawQuery.slice(0, 100) : '';
  const normalized = cat.replace(/[^\w-]/g, '').toLowerCase();
  return {
    category: VALID_NEWS_CATEGORIES.has(normalized) ? normalized : 'all',
    query: q.replace(/[<>{}\\]/g, '').trim(),
  };
}

const CATEGORY_TOPICS: Record<string, string> = {
  ai: 'latest breaking technology news in Artificial Intelligence, LLMs, and neural agents',
  cloud: 'latest technology news in Cloud Infrastructure, Kubernetes, DevOps, and high availability systems',
  iot: 'latest technology news in Industrial IoT, edge computing, smart factories, and sensor telemetry',
  chips: 'latest technology news in semiconductors, microelectronics, VLSI hardware, and chip manufacturing',
  security: 'latest technology news in cybersecurity, zero-trust infrastructure, and network defense',
};

export function newsPromptTopic(category: string, query: string): string {
  if (query) return `latest technology news specifically regarding "${query}"`;
  return (
    CATEGORY_TOPICS[category] ??
    'top breaking technology news today in artificial intelligence, cloud infrastructure, semiconductors, industrial IoT, or distributed systems'
  );
}

/** Offline fallback: filter the curated articles by category and free-text query. */
export function filterCuratedNews(category: string, query: string, articles = CURATED_TECH_NEWS): TechNewsArticle[] {
  let filtered = category === 'all' ? articles : articles.filter((a) => a.category === category);
  if (query) {
    const q = query.toLowerCase();
    filtered = filtered.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }
  return filtered;
}
