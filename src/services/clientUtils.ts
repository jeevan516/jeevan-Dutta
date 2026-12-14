/**
 * Small browser helpers and React hooks shared across components.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

const REVEAL_ALL_EVENT = 'jd:reveal-all'; // keep in sync with components/ui/LazySection

/** Smooth scrolling unless the visitor asked the OS for reduced motion. */
function scrollBehavior(): ScrollBehavior {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

/**
 * Scroll to a section by ID, compensating for the sticky header height. Deferred (lazy) sections are
 * mounted first, and the position is re-aimed while they load and change the layout.
 */
export function scrollToSectionId(id: string, extraOffset = 8): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  window.dispatchEvent(new Event(REVEAL_ALL_EVENT));
  const top = () => {
    const target = document.getElementById(id) ?? el;
    const header = document.querySelector('header');
    const offset = (header instanceof HTMLElement ? header.offsetHeight : 80) + extraOffset;
    return Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
  };
  window.scrollTo({ top: top(), behavior: scrollBehavior() });
  // Deferred sections mount and change the page height while we scroll, so re-aim a few times until the target
  // holds still. Any manual scroll input by the visitor cancels this immediately.
  let ticks = 0;
  let settled = 0;
  const cancel = () => {
    window.clearInterval(timer);
    window.removeEventListener('wheel', cancel);
    window.removeEventListener('touchstart', cancel);
    window.removeEventListener('keydown', cancel);
  };
  const timer = window.setInterval(() => {
    ticks += 1;
    const delta = top() - window.scrollY;
    if (Math.abs(delta) > 24) {
      settled = 0;
      window.scrollTo({ top: top(), behavior: scrollBehavior() });
    } else {
      settled += 1;
    }
    if (ticks > 40 || (ticks > 2 && settled >= 3)) cancel();
  }, 450);
  window.addEventListener('wheel', cancel, { passive: true });
  window.addEventListener('touchstart', cancel, { passive: true });
  window.addEventListener('keydown', cancel);
  return true;
}

/** Scroll back to the top of the page. */
export function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
}

/** Live Hamburg (Europe/Berlin) HH:MM clock updated every 30 seconds. */
export function useHamburgClock(isDe = false): string {
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () => {
      try {
        setTime(
          new Intl.DateTimeFormat(isDe ? 'de-DE' : 'en-GB', {
            timeZone: 'Europe/Berlin',
            hour: '2-digit',
            minute: '2-digit',
          }).format(new Date()),
        );
      } catch {
        setTime('');
      }
    };
    update();
    const id = window.setInterval(update, 30_000);
    return () => window.clearInterval(id);
  }, [isDe]);
  return time;
}

/** Transient badge/copy indicator that automatically resets after `durationMs`. */
export function useTransientKey<T extends string>(durationMs = 2000): [T | null, (key: T) => void] {
  const [activeKey, setActiveKey] = useState<T | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const trigger = useCallback(
    (key: T) => {
      setActiveKey(key);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setActiveKey(null), durationMs);
    },
    [durationMs],
  );

  return [activeKey, trigger];
}

/** Copy text to the clipboard with a legacy fallback. Resolves true on success. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to legacy path
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/**
 * Fetch JSON from a local dev-only `/api/*` route. On the static GitHub Pages build
 * these routes don't exist (404, or index.html served with 200), so this rejects
 * unless the response is OK *and* actually JSON. Callers fall back client-side.
 */
export async function fetchApiJson<T>(path: string, init?: RequestInit, timeoutMs = 8000): Promise<T> {
  // The published site (GitHub Pages) has no server: skip the request instead of logging a 404.
  if (window.location.hostname.endsWith('.github.io')) {
    throw new Error('API unavailable on the static site');
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(path, { ...init, signal: controller.signal });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !type.includes('application/json')) {
      throw new Error(`API unavailable (${res.status})`);
    }
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}
