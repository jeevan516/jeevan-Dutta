// Runs the eval questions through the real client path (retrieval + history + fetch) against a local Worker.
// Prereq: `wrangler dev` running in chat-worker/ with a git-ignored .dev.vars containing GROQ_API_KEY.
//   npx tsx chat-worker/scripts/run-eval.ts [http://127.0.0.1:8787/chat] > chat-worker/eval/new-bot.json
// The Worker only accepts allowlisted origins, so this script sends the localhost dev origin.
import { readFileSync } from 'node:fs';
import { answerWithFallback } from '../../src/services/chatClient';

const url = process.argv[2] ?? 'http://127.0.0.1:8787/chat';
const qs = JSON.parse(readFileSync(new URL('../eval/questions.json', import.meta.url), 'utf8')) as {
  id: number;
  lang: 'en' | 'de';
  q: string;
}[];

const withOrigin: typeof fetch = (input, init) =>
  fetch(input, { ...init, headers: { ...(init?.headers as Record<string, string>), Origin: 'http://localhost:5173' } });

const out = [];
for (const x of qs) {
  const { reply, source } = await answerWithFallback(x.q, [], x.lang, { apiUrl: url, fetchImpl: withOrigin });
  out.push({ id: x.id, source, answer: reply.text });
  await new Promise((r) => setTimeout(r, Number(process.env.EVAL_DELAY_MS) || 2500)); // free Groq tiers allow only ~8k tokens per minute
}
console.log(JSON.stringify(out, null, 2));
