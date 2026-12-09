import { describe, expect, it } from 'vitest';
import { answerPortfolioQuestion, buildPortfolioCorpus, matchRoleRequirements } from '../src/services/portfolioRag';

describe('portfolio Hybrid RAG engine', () => {
  it('indexes projects, bootcamp stages, experience, thesis, skills, and certs cleanly', () => {
    const corpus = buildPortfolioCorpus();
    expect(corpus.length).toBeGreaterThan(20);
    expect(corpus.some((c) => c.id === 'master-thesis')).toBe(true);
    expect(corpus.some((c) => c.kind === 'experience')).toBe(true);
    expect(corpus.some((c) => c.kind === 'project')).toBe(true);
  });

  it('retrieves specific technical project evidence via BM25 + vector cosine similarity', () => {
    const elec = answerPortfolioQuestion('Explain conformal prediction and MLflow in Electricity Hours', 'en');
    expect(elec.intent).toBe('rag');
    expect(elec.citations?.length).toBeGreaterThan(0);
    expect(elec.citations?.[0].targetId).toContain('electricity');
    expect(elec.ragTrace?.topHybridScore).toBeGreaterThan(0.35);

    const thesis = answerPortfolioQuestion('ZanderLink CRC-5 deterministic reaction time Vivado', 'en');
    expect(thesis.intent).toBe('rag');
    expect(thesis.citations?.some((c) => c.id === 'master-thesis')).toBe(true);
    expect(thesis.text).toMatch(/12\s*µs|9\.75\s*µs|CRC-5/i);
  });

  it('supports bilingual German queries and synomym expansion', () => {
    const de = answerPortfolioQuestion('Was hat er bei WaDaCon mit Grafana gemacht?', 'de');
    expect(de.intent).toBe('rag');
    expect(de.citations?.some((c) => c.id === 'exp-wadacon-gmbh')).toBe(true);
    expect(de.text).toMatch(/Hybrid-RAG/i);
  });

  it('matches multi-skill job requirements against verified portfolio sources', () => {
    const jd = matchRoleRequirements('Looking for Python, FastAPI, MLflow, Docker, Prometheus', 'en');
    expect(jd.intent).toBe('jd-match');
    expect(jd.citations?.length).toBeGreaterThan(0);
    expect(jd.text).toMatch(/PYTHON: Verified/i);
    expect(jd.text).toMatch(/DOCKER: Verified/i);
  });

  it('rejects unrelated off-topic trivia safely', () => {
    const off = answerPortfolioQuestion('What is the weather in Berlin today?', 'en');
    expect(off.intent).toBe('out-of-scope');
    expect(off.citations).toBeUndefined();
  });
});
