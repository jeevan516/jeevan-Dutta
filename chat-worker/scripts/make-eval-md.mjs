// Builds eval/EVAL.md from questions.json, old-bot-before.json (pre-change local bot) and new-bot.json (Worker run).
//   node chat-worker/scripts/make-eval-md.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const read = (f) => JSON.parse(readFileSync(new URL(`../eval/${f}`, import.meta.url), 'utf8'));
const qs = read('questions.json');
const oldBot = Object.fromEntries(read('old-bot-before.json').map((x) => [x.id, x.answer]));
const newBot = Object.fromEntries(read('new-bot.json').map((x) => [x.id, x]));

const clean = (t, n = 380) => {
  const s = t.replace(/\s+/g, ' ').replace(/\|/g, '/').trim();
  return s.length > n ? `${s.slice(0, n)}...` : s;
};
const rows = qs.map((q) => {
  const n = newBot[q.id];
  return `| ${q.id} | ${q.lang} ${q.cat} | ${clean(q.q, 120)} | ${clean(oldBot[q.id], 260)} | ${n.source === 'llm' ? 'LLM' : 'local fallback'}: ${clean(n.answer)} |`;
});
const llm = Object.values(newBot).filter((x) => x.source === 'llm').length;
const md = `# Chatbot eval: old bot vs new bot

Run on 2026-12-14. "Old bot" is the local retrieval-only answerer as it was on main. "New bot" is the real client path (retrieval context + conversation + fetch) against \`wrangler dev\` calling Groq. ${llm}/${qs.length} answers came from the LLM; the rest fell back to the improved local answerer (see notes).

| # | Type | Question | Old bot | New bot |
|---|------|----------|---------|---------|
${rows.join('\n')}
`;
writeFileSync(new URL('../eval/EVAL.md', import.meta.url), md);
console.log(`wrote EVAL.md (${llm}/${qs.length} LLM)`);
