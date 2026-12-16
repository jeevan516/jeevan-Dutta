import type { Lang } from './prompt';
import { cleanText, hasInjectionHint } from './promptSafety';

export const LIMITS = {
  bodyBytes: 16_000,
  maxMessages: 12,
  maxMessageChars: 1_000,
  maxContextItems: 4,
  maxContextChars: 1_200,
};

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  lang: Lang;
  context: string[];
}

export type Validation = { ok: true; value: ChatRequest } | { ok: false; error: string };

/** Strict validation: only user/assistant roles are accepted, so a client can never inject a system message. */
export function validateChatRequest(raw: unknown): Validation {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'invalid_body' };
  const body = raw as Record<string, unknown>;

  if (!Array.isArray(body.messages) || body.messages.length === 0) return { ok: false, error: 'messages_required' };
  if (body.messages.length > LIMITS.maxMessages) return { ok: false, error: 'too_many_messages' };

  const messages: ChatMessage[] = [];
  for (const m of body.messages) {
    if (!m || typeof m !== 'object') return { ok: false, error: 'invalid_message' };
    const { role, content } = m as Record<string, unknown>;
    if (role !== 'user' && role !== 'assistant') return { ok: false, error: 'invalid_role' };
    if (typeof content !== 'string') return { ok: false, error: 'invalid_message' };
    if (content.length > LIMITS.maxMessageChars) return { ok: false, error: 'message_too_long' };
    const clean = cleanText(content).trim();
    if (clean.length === 0) return { ok: false, error: 'invalid_message' };
    if (hasInjectionHint(clean)) console.warn(`[prompt-safety] possible prompt-injection phrase in ${role} turn (kept)`);
    messages.push({ role, content: clean });
  }
  if (messages[messages.length - 1].role !== 'user') return { ok: false, error: 'last_must_be_user' };

  const lang: Lang = body.lang === 'de' ? 'de' : 'en';

  let context: string[] = [];
  if (body.context !== undefined) {
    if (!Array.isArray(body.context)) return { ok: false, error: 'invalid_context' };
    context = body.context
      .filter((c): c is string => typeof c === 'string')
      .map((c) => cleanText(c, LIMITS.maxContextChars).trim())
      .filter((c) => c.length > 0)
      .slice(0, LIMITS.maxContextItems);
  }

  return { ok: true, value: { messages, lang, context } };
}
