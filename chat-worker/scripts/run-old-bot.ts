// Runs the questions through the local (pre-LLM) answerer and prints JSON. Run from the repo root:
//   npx tsx chat-worker/scripts/run-old-bot.ts > chat-worker/eval/old-bot.json
import { readFileSync } from 'node:fs';
import { answerPortfolioQuestion } from '../../src/services/portfolioRag';

const qs = JSON.parse(readFileSync(new URL('../eval/questions.json', import.meta.url), 'utf8'));
const out = qs.map((x: { id: number; lang: 'en' | 'de'; q: string }) => ({
  id: x.id,
  answer: answerPortfolioQuestion(x.q, x.lang).text,
}));
console.log(JSON.stringify(out, null, 2));
