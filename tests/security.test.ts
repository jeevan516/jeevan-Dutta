import { describe, expect, it } from 'vitest';
import { isSafeUrl, isValidEmail, safeJsonParse, sanitizeInput } from '../src/utils/security';

describe('security utilities', () => {
  it('strips dangerous HTML tags, event handlers, and javascript URIs', () => {
    const clean = sanitizeInput('<script>alert(1)</script><img src=x onerror=alert(2)>Hello javascript:void(0)');
    expect(clean).not.toMatch(/<script/i);
    expect(clean).not.toMatch(/onerror/i);
    expect(clean).not.toMatch(/javascript:/i);
    expect(clean).toContain('Hello');
  });

  it('validates email addresses strictly', () => {
    expect(isValidEmail('recruiter@example.de')).toBe(true);
    expect(isValidEmail('not-an-email')).toBe(false);
    expect(isValidEmail('a@b')).toBe(false);
  });

  it('blocks prototype pollution keys in safeJsonParse', () => {
    const parsed = safeJsonParse<Record<string, unknown>>(
      '{"ok":true,"__proto__":{"polluted":1},"constructor":{"x":2}}',
      {},
    );
    expect(parsed.ok).toBe(true);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(safeJsonParse('{bad-json', { fallback: true })).toEqual({ fallback: true });
  });

  it('allows only http and https external URLs', () => {
    expect(isSafeUrl('https://github.com/jeevan516')).toBe(true);
    expect(isSafeUrl('http://127.0.0.1:8822')).toBe(true);
    expect(isSafeUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeUrl('data:text/html,<script>1</script>')).toBe(false);
    expect(isSafeUrl('')).toBe(false);
  });
});
