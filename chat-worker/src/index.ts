import { buildSystemPrompt } from './prompt';
import { cleanText } from './promptSafety';
import { LIMITS, validateChatRequest } from './validate';

export interface Env {
  GROQ_API_KEY: string;
  GROQ_MODEL?: string;
  GROQ_FALLBACK_MODEL?: string;
  /** Comma-separated exact origins allowed to call the Worker. */
  ALLOWED_ORIGINS?: string;
  RATE_LIMIT_MAX?: string;
  RATE_LIMIT_WINDOW_SECONDS?: string;
  /** Optional KV namespace for the per-IP rate limit. Without it an in-memory (per-isolate) limiter is used. */
  RATE_KV?: KVNamespace;
}

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-120b';
const DEFAULT_FALLBACK_MODEL = 'openai/gpt-oss-20b';
const MAX_TOKENS = 400;
const MAX_REPLY_CHARS = 2_000;
const UPSTREAM_TIMEOUT_MS = 10_000;

const memoryHits = new Map<string, { count: number; resetAt: number }>();

function allowedOrigins(env: Env): string[] {
  return (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function corsHeaders(origin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  };
}

function json(status: number, body: unknown, origin?: string, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...(origin ? corsHeaders(origin) : {}),
      ...extra,
    },
  });
}

/** Fixed-window counter per client IP. Returns seconds to wait when the limit is hit, else 0. */
async function rateLimit(env: Env, ip: string): Promise<number> {
  const max = Number(env.RATE_LIMIT_MAX) || 20;
  const windowS = Number(env.RATE_LIMIT_WINDOW_SECONDS) || 600;
  const now = Math.floor(Date.now() / 1000);
  const windowId = Math.floor(now / windowS);
  const retryAfter = (windowId + 1) * windowS - now;

  if (env.RATE_KV) {
    const key = `rl:${ip}:${windowId}`;
    const count = Number((await env.RATE_KV.get(key)) ?? 0);
    if (count >= max) return retryAfter;
    // Not atomic, which is acceptable for abuse protection (worst case a few extra requests).
    await env.RATE_KV.put(key, String(count + 1), { expirationTtl: windowS + 60 });
    return 0;
  }

  const entry = memoryHits.get(ip);
  if (!entry || entry.resetAt <= now) {
    if (memoryHits.size > 5_000) memoryHits.clear();
    memoryHits.set(ip, { count: 1, resetAt: now + windowS });
    return 0;
  }
  if (entry.count >= max) return entry.resetAt - now;
  entry.count += 1;
  return 0;
}

async function callGroq(env: Env, model: string, messages: unknown[]): Promise<Response> {
  return fetch(GROQ_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: MAX_TOKENS,
      temperature: 0.2,
      stream: false,
      // gpt-oss models "think" before answering; keep that small so the 400-token cap is spent on the answer.
      ...(model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low', include_reasoning: false } : {}),
    }),
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
}

async function handleChat(request: Request, env: Env, origin: string): Promise<Response> {
  if (!env.GROQ_API_KEY) return json(503, { error: 'not_configured' }, origin);

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const wait = await rateLimit(env, ip);
  if (wait > 0) return json(429, { error: 'rate_limited' }, origin, { 'Retry-After': String(wait) });

  if (!(request.headers.get('Content-Type') ?? '').toLowerCase().includes('application/json')) {
    return json(415, { error: 'json_required' }, origin);
  }
  const text = await request.text();
  if (text.length > LIMITS.bodyBytes) return json(413, { error: 'body_too_large' }, origin);

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return json(400, { error: 'invalid_json' }, origin);
  }
  const v = validateChatRequest(parsed);
  if (!v.ok) return json(400, { error: v.error }, origin);

  const { messages, lang, context } = v.value;
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
  const payload = [{ role: 'system', content: buildSystemPrompt(lang, context, lastUser) }, ...messages];

  const models = [env.GROQ_MODEL || DEFAULT_MODEL, env.GROQ_FALLBACK_MODEL || DEFAULT_FALLBACK_MODEL];
  for (const model of models) {
    let res: Response;
    try {
      res = await callGroq(env, model, payload);
    } catch {
      continue; // timeout or network error: try the fallback model
    }
    if (!res.ok) {
      // Rate limit, overload or retired model: try the fallback; other client errors will not improve.
      if (res.status === 429 || res.status >= 500 || res.status === 404 || res.status === 400) continue;
      break;
    }
    const data = (await res.json().catch(() => null)) as { choices?: { message?: { content?: string } }[] } | null;
    const reply = cleanText(data?.choices?.[0]?.message?.content).trim();
    if (reply) return json(200, { reply: reply.slice(0, MAX_REPLY_CHARS), model }, origin);
  }
  return json(502, { error: 'upstream_unavailable' }, origin);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') ?? '';
    const originOk = origin !== '' && allowedOrigins(env).includes(origin);

    if (url.pathname === '/health' && request.method === 'GET') return json(200, { ok: true });
    if (url.pathname !== '/chat') return json(404, { error: 'not_found' });

    if (!originOk) return json(403, { error: 'origin_not_allowed' });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(origin) });
    if (request.method !== 'POST') return json(405, { error: 'method_not_allowed' }, origin, { Allow: 'POST, OPTIONS' });

    return handleChat(request, env, origin);
  },
} satisfies ExportedHandler<Env>;
