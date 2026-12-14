import { answerPortfolioQuestion, retrieveChatContext, type ChatbotReply } from './portfolioRag';

export interface HistoryTurn {
  sender: 'bot' | 'user';
  text: string;
}

export type ReplySource = 'llm' | 'local';

export interface ChatResult {
  reply: ChatbotReply;
  source: ReplySource;
}

export const CHAT_TIMEOUT_MS = 12_000;
export const MAX_HISTORY_TURNS = 6;
const MAX_CONTENT_CHARS = 990; // the Worker rejects messages over 1000 characters

/** Build-time Worker URL. (Cast because the project has no vite/client type reference.) */
export function getChatApiUrl(): string {
  const env = (import.meta as unknown as { env?: { VITE_CHAT_API_URL?: string } }).env;
  return env?.VITE_CHAT_API_URL?.trim() ?? '';
}

/** Last few turns as API messages, ending with the new question. The welcome card is not part of the conversation. */
export function buildApiMessages(history: HistoryTurn[], query: string): { role: 'user' | 'assistant'; content: string }[] {
  const turns = [...history.map((t) => ({ role: t.sender === 'user' ? ('user' as const) : ('assistant' as const), content: t.text })), { role: 'user' as const, content: query }]
    .slice(-MAX_HISTORY_TURNS)
    .map((m) => ({ ...m, content: m.content.slice(0, MAX_CONTENT_CHARS) }));
  while (turns.length > 1 && turns[0].role !== 'user') turns.shift();
  return turns;
}

export interface ChatDeps {
  apiUrl?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

const LLM_FOLLOW_UPS = {
  en: ['Check role fit for these skills', 'How can I contact Jeevan?', 'Open Executive Brief or PDF CV'],
  de: ['Passend für diese Rolle prüfen (JD-Check)', 'Wie erreiche ich Jeevan?', 'Lebenslauf / Recruiter-Brief öffnen'],
};

/** Calls the Worker. Throws on network error, timeout, non-2xx (incl. 429) or an empty reply. */
async function askWorker(
  apiUrl: string,
  query: string,
  history: HistoryTurn[],
  language: 'en' | 'de',
  fetchImpl: typeof fetch,
  timeoutMs: number,
): Promise<ChatResult> {
  const ctx = retrieveChatContext(query, 3);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: buildApiMessages(history, query), lang: language, context: ctx.excerpts }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`chat api ${res.status}`);
    const data = (await res.json()) as { reply?: unknown };
    if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('empty reply');
    return {
      source: 'llm',
      reply: {
        intent: 'rag',
        text: data.reply.trim(),
        citations: ctx.citations.length ? ctx.citations : undefined,
        followUps: LLM_FOLLOW_UPS[language],
        ragTrace: ctx.citations.length
          ? { corpusSize: 0, candidateCount: ctx.citations.length, topHybridScore: Number(ctx.topScore.toFixed(2)), bm25Weight: 0.55, vectorWeight: 0.45 }
          : undefined,
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

/** LLM answer when a Worker URL is configured and reachable, otherwise the local answerer. Never throws. */
export async function answerWithFallback(
  query: string,
  history: HistoryTurn[],
  language: 'en' | 'de',
  deps: ChatDeps = {},
): Promise<ChatResult> {
  const apiUrl = deps.apiUrl ?? getChatApiUrl();
  if (apiUrl) {
    try {
      return await askWorker(apiUrl, query, history, language, deps.fetchImpl ?? fetch, deps.timeoutMs ?? CHAT_TIMEOUT_MS);
    } catch {
      // network error, timeout, 429 or bad reply: fall through to the local answerer
    }
  }
  return { source: 'local', reply: answerPortfolioQuestion(query, language) };
}
