import { describe, expect, it } from 'vitest';
import {
  filterCuratedNews,
  isSafeHttpUrl,
  newsPromptTopic,
  normalizeNewsParams,
  sanitizeTrackerField,
} from '../server/news';
import { CURATED_TECH_NEWS } from '../src/services/techNewsData';

describe('server news helpers', () => {
  it('accepts only http(s) URLs', () => {
    expect(isSafeHttpUrl('https://example.com/a')).toBe(true);
    expect(isSafeHttpUrl('http://example.com')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('not a url')).toBe(false);
    expect(isSafeHttpUrl(42)).toBe(false);
  });

  it('cleans tracker fields and falls back on empty or non-string input', () => {
    expect(sanitizeTrackerField('<b>Berlin</b>\n', 'x')).toBe('bBerlin/b');
    expect(sanitizeTrackerField('   ', 'fallback')).toBe('fallback');
    expect(sanitizeTrackerField({}, 'fallback')).toBe('fallback');
    expect(sanitizeTrackerField('a'.repeat(80), 'x')).toHaveLength(50);
  });

  it('restricts the category to the allowlist and strips risky query characters', () => {
    expect(normalizeNewsParams('AI', ' llm{x} ')).toEqual({ category: 'ai', query: 'llmx' });
    expect(normalizeNewsParams('../etc', undefined)).toEqual({ category: 'all', query: '' });
    expect(normalizeNewsParams(['ai'], 'q'.repeat(200)).query).toHaveLength(100);
  });

  it('builds a prompt topic from the query first, then the category', () => {
    expect(newsPromptTopic('ai', 'rust')).toContain('"rust"');
    expect(newsPromptTopic('cloud', '')).toContain('Kubernetes');
    expect(newsPromptTopic('all', '')).toContain('top breaking technology news');
  });

  it('filters the curated fallback by category and query', () => {
    expect(filterCuratedNews('all', '')).toHaveLength(CURATED_TECH_NEWS.length);
    const ai = filterCuratedNews('ai', '');
    expect(ai.length).toBeGreaterThan(0);
    expect(ai.every((a) => a.category === 'ai')).toBe(true);
    expect(filterCuratedNews('all', 'zzzz-no-such-topic')).toHaveLength(0);
  });
});
