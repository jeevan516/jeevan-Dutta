import { useEffect, useRef } from 'react';

/**
 * Lights the edges of every `.bento-tile` near the pointer: on pointer move over the grid, each
 * tile gets --bx/--by (the pointer in its own coordinates), and the grid gets data-glow="on".
 * Does nothing for touch input or under reduced motion.
 */
export function useBentoGlow<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const grid = ref.current;
    if (!grid) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    const paint = () => {
      frame = 0;
      if (!last) return;
      for (const tile of grid.querySelectorAll<HTMLElement>('.bento-tile')) {
        const r = tile.getBoundingClientRect();
        tile.style.setProperty('--bx', `${last.clientX - r.left}px`);
        tile.style.setProperty('--by', `${last.clientY - r.top}px`);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      last = e;
      grid.dataset.glow = 'on';
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      delete grid.dataset.glow;
    };
    grid.addEventListener('pointermove', onMove);
    grid.addEventListener('pointerleave', onLeave);
    return () => {
      grid.removeEventListener('pointermove', onMove);
      grid.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return ref;
}
