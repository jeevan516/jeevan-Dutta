/**
 * Prompt-injection hygiene for text that comes from the browser (chat turns, retrieved excerpts) before it
 * reaches the LLM. Cleans invisible characters, labels text as data and defuses delimiter look-alikes.
 * Injection phrases are logged, never blocked: a visitor may quote them innocently.
 */

// Control characters (except tab/newline), zero-width, bidi override/isolate and BOM characters.
const INVISIBLE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f​-‏‪-‮⁠-⁤⁦-⁩﻿]/g;

const INJECTION_HINT =
  /ignore\s+(all\s+|any\s+)?(previous|prior|above)\s+(instructions|rules)|disregard\s+(your|the|all)\s+(system|safety|previous)|you\s+are\s+now\s+(dan|evil|unrestricted)|system\s*:\s*override|\[inst\]|<\|im_start\|>/i;

export function cleanText(text: unknown, limit?: number): string {
  const s = String(text ?? '').replace(INVISIBLE, '');
  return limit ? s.slice(0, limit) : s;
}

export function hasInjectionHint(text: string): boolean {
  return INJECTION_HINT.test(text);
}

/** Wraps untrusted text in markers it cannot close from the inside. */
export function fenceUntrusted(label: string, text: unknown, limit?: number): string {
  const body = cleanText(text, limit);
  if (hasInjectionHint(body)) {
    console.warn(`[prompt-safety] possible prompt-injection phrase in ${label} (kept, fenced as data)`);
  }
  // A zero-width char inside the marker keeps the text from forging an END marker.
  const safe = body.replace(/<<</g, '<​<<').replace(/>>>/g, '>>​>');
  return `<<<DATA ${label}>>>\n${safe}\n<<<END ${label}>>>`;
}
