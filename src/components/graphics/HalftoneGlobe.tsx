import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/** Hamburg, where I live and work from. */
const HOME = { lat: 53.55, lon: 9.99 };
const INK = '237 236 231'; // blood-lang.org ink
const RED = '#f2a541'; // JD amber marker on the dark hero (red stays in the Blood section)

interface Props {
  label?: string;
  /** Turn the globe so Hamburg sits this many degrees left of centre (e.g. to peek out beside a photo). */
  offset?: number;
  className?: string;
}

const rad = (d: number) => (d * Math.PI) / 180;

/** Points spread evenly over a sphere (Fibonacci lattice), as unit vectors. */
function lattice(n: number) {
  const pts: [number, number, number, number][] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    const x = Math.cos(t) * r;
    const z = Math.sin(t) * r;
    // a fixed, moon-like surface texture: soft bands and a few dark "seas"
    const lat = Math.asin(y);
    const lon = Math.atan2(z, x);
    const tex = 0.78 + 0.14 * Math.sin(lat * 5 + Math.cos(lon * 3)) + 0.08 * Math.cos(lon * 7 + lat * 2);
    pts.push([x, y, z, tex]);
  }
  return pts;
}

/**
 * A halftone globe drawn on a 2D canvas: dots whose size follows the light, the way blood-lang.org
 * draws its moon. Hamburg is marked in red with a leader line. It sways gently around Hamburg;
 * under reduced motion it is drawn once and stays still. Decorative (aria-hidden).
 */
export const HalftoneGlobe: React.FC<Props> = ({ label = 'Hamburg', offset = 0, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pts = lattice(1700);
    const home: [number, number, number] = [
      Math.cos(rad(HOME.lat)) * Math.cos(rad(HOME.lon)),
      Math.sin(rad(HOME.lat)),
      Math.cos(rad(HOME.lat)) * Math.sin(rad(HOME.lon)),
    ];
    // light from the upper left, slightly in front
    const L = [-0.55, 0.55, 0.63];
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.42;
      const cx = w * 0.5;
      const cy = h * 0.5;
      // face Hamburg (lon + yaw = 90deg puts it at the front), sway +-28deg, tilt so the north shows
      const yaw = rad(90 - HOME.lon + offset) + Math.sin(t / 9000) * rad(offset ? 8 : 28);
      const tilt = rad(20);
      const cyw = Math.cos(yaw), syw = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
      const rot = (x: number, y: number, z: number): [number, number, number] => {
        const x1 = x * cyw - z * syw;
        const z1 = x * syw + z * cyw;
        const y2 = y * ct - z1 * st;
        const z2 = y * st + z1 * ct;
        return [x1, y2, z2];
      };
      const maxDot = Math.max(1.1, R / 70);
      for (const [x, y, z, tex] of pts) {
        const [X, Y, Z] = rot(x, y, z);
        if (Z < -0.05) continue;
        const lambert = Math.max(0, X * L[0] + Y * L[1] + Z * L[2]);
        const b = (0.12 + 0.88 * lambert) * tex;
        const size = maxDot * (0.25 + 0.95 * b);
        const alpha = Math.min(1, 0.15 + b * 0.95) * Math.min(1, (Z + 0.05) * 4);
        ctx.fillStyle = `rgb(${INK} / ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + X * R, cy - Y * R, size, 0, Math.PI * 2);
        ctx.fill();
      }
      // rim
      ctx.strokeStyle = `rgb(${INK} / 0.12)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R + 2, 0, Math.PI * 2);
      ctx.stroke();

      // Hamburg marker with a label, like the crater labels on blood-lang.org
      const [hx, hy, hz] = rot(home[0], home[1], home[2]);
      if (hz > 0.05) {
        const px = cx + hx * R;
        const py = cy - hy * R;
        const pulse = reduce ? 0 : (Math.sin(t / 500) + 1) / 2;
        ctx.strokeStyle = RED;
        ctx.fillStyle = RED;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(px, py, 9 + pulse * 4, 0, Math.PI * 2);
        ctx.globalAlpha = 0.5 - pulse * 0.35;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
        // crosshair ticks
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          ctx.beginPath();
          ctx.moveTo(px + dx * 7, py + dy * 7);
          ctx.lineTo(px + dx * 12, py + dy * 12);
          ctx.stroke();
        }
        // leader line out to the left and the label
        const lx = cx - R * 1.02;
        const ly = py - R * 0.18;
        ctx.beginPath();
        ctx.moveTo(px - 9, py - 4);
        ctx.lineTo(px - R * 0.3, ly);
        ctx.lineTo(lx, ly);
        ctx.stroke();
        ctx.font = `500 ${Math.max(12, Math.round(R / 13))}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textBaseline = 'bottom';
        ctx.fillText(label, lx, ly - 4);
      }
    };

    resize();
    const loop = (t: number) => {
      if (visible) draw(t);
      raf = requestAnimationFrame(loop);
    };
    if (reduce) draw(0);
    else raf = requestAnimationFrame(loop);

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) draw(0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver((e) => {
      visible = e.some((x) => x.isIntersecting);
    });
    io.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [reduce, label, offset]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`block w-full h-full ${className}`} />;
};

export default HalftoneGlobe;
