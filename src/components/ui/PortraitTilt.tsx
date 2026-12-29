import React, { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

interface Props {
  alt: string;
  title: string;
  subtitle: string;
}

/**
 * The large hero portrait in the octagon frame, lifted off the page in 3D: it tilts gently towards
 * the mouse, with a light sheen that follows. Still under reduced motion and on touch.
 */
export const PortraitTilt: React.FC<Props> = ({ alt, title, subtitle }) => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 140, damping: 18 });
  const sy = useSpring(py, { stiffness: 140, damping: 18 });
  const rotateY = useTransform(sx, (v) => -6 + v * 9);
  const rotateX = useTransform(sy, (v) => 3 - v * 7);
  const sheenX = useTransform(sx, (v) => `${50 + v * 35}%`);
  const sheenY = useTransform(sy, (v) => `${40 + v * 30}%`);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    px.set(((e.clientX - r.left) / r.width) * 2 - 1);
    py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div ref={ref} className="portrait3d" onPointerMove={onMove} onPointerLeave={onLeave}>
      <motion.div className="portrait3d__rig" style={reduce ? { rotateX: 3, rotateY: -6 } : { rotateX, rotateY }}>
        <div className="relative p-[3px] aurora-ring jd-octagon-mask portrait3d__frame">
          <div className="relative overflow-hidden bg-surface jd-octagon-mask">
            <img
              src="./jeevan-dutta.jpg"
              alt={alt}
              width={340}
              height={400}
              fetchPriority="high"
              decoding="async"
              className="pro-portrait__img block w-full aspect-[17/20] object-cover object-top"
            />
            <motion.span
              aria-hidden="true"
              className="portrait3d__sheen"
              style={reduce ? undefined : { ['--sx' as string]: sheenX, ['--sy' as string]: sheenY }}
            />
            <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[rgb(10_10_10/0.9)] to-transparent">
              <p className="text-base font-semibold text-white">{title}</p>
              <p className="text-sm text-white/85">{subtitle}</p>
            </div>
          </div>
        </div>
        {/* a red Blood-style tag floating in front of the photo */}
        <span className="portrait3d__tag blood-mark hero-mark" aria-hidden="true">Hamburg · DACH · Remote</span>
      </motion.div>
      <div className="portrait3d__shadow" aria-hidden="true" />
    </div>
  );
};

export default PortraitTilt;
