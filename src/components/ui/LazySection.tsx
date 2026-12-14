import React, { Suspense, useEffect, useRef, useState } from 'react';

/** Fired by scrollToSectionId so a jump to any section first mounts every deferred section above it. */
export const REVEAL_ALL_EVENT = 'jd:reveal-all';

interface LazySectionProps {
  /** Id of the section inside; the placeholder carries it so anchor links resolve before the chunk loads. */
  id: string;
  /** Approximate rendered height in px, so the page does not jump when the section arrives. */
  minHeight?: number;
  /** How far outside the viewport to start loading. */
  rootMargin?: string;
  children: React.ReactNode;
}

/**
 * Mounts its children (React.lazy sections) only once they are near the viewport, or when the visitor
 * jumps to a section. Keeps heavy sections (charts, 3D, big data) out of the first load.
 */
export const LazySection: React.FC<LazySectionProps> = ({ id, minHeight = 600, rootMargin = '600px 0px', children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) return;
    const reveal = () => setMounted(true);
    window.addEventListener(REVEAL_ALL_EVENT, reveal);
    const el = ref.current;
    let io: IntersectionObserver | undefined;
    if (!el || typeof IntersectionObserver === 'undefined') {
      reveal();
    } else {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) reveal();
        },
        { rootMargin },
      );
      io.observe(el);
    }
    return () => {
      window.removeEventListener(REVEAL_ALL_EVENT, reveal);
      io?.disconnect();
    };
  }, [mounted, rootMargin]);

  if (!mounted) {
    return <div ref={ref} id={id} aria-hidden="true" style={{ minHeight }} />;
  }
  return <Suspense fallback={<div id={id} aria-hidden="true" style={{ minHeight }} />}>{children}</Suspense>;
};
