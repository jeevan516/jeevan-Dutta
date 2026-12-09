/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * UI/UX Pro Max - Spotlight Card Component
 * Powered by Motion (github.com/motiondivision/motion)
 * Features cursor-tracking radiant spotlight and subtle 3D tilt physics.
 */

import React, { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  enableTilt?: boolean;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  spotlightColor = 'color-mix(in srgb, var(--jd-accent) 15%, transparent)',
  enableTilt = false,
  ...props
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const useTilt = enableTilt && !reduce;
  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);

  // 3D Tilt calculation
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const tiltSpringX = useSpring(rawTiltX, { stiffness: 240, damping: 24 });
  const tiltSpringY = useSpring(rawTiltY, { stiffness: 240, damping: 24 });
  const rotateX = useTransform(tiltSpringY, [-0.5, 0.5], [4.5, -4.5]);
  const rotateY = useTransform(tiltSpringX, [-0.5, 0.5], [-4.5, 4.5]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;
    mouseX.set(x);
    mouseY.set(y);

    if (useTilt) {
      const normalizedX = (x / width) - 0.5;
      const normalizedY = (y / height) - 0.5;
      rawTiltX.set(normalizedX);
      rawTiltY.set(normalizedY);
    }
  };

  const handleMouseLeave = () => {
    mouseX.set(-1000);
    mouseY.set(-1000);
    if (useTilt) {
      rawTiltX.set(0);
      rawTiltY.set(0);
    }
  };

  const backgroundGradient = useMotionTemplate`
    radial-gradient(
      450px circle at ${mouseX}px ${mouseY}px,
      ${spotlightColor},
      transparent 80%
    )
  `;

  const borderGradient = useMotionTemplate`
    radial-gradient(
      320px circle at ${mouseX}px ${mouseY}px,
      color-mix(in srgb, var(--card-c, var(--jd-accent)) 55%, transparent),
      transparent 70%
    )
  `;

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={useTilt ? { rotateX, rotateY, transformPerspective: 1000 } : undefined}
      className={`group relative overflow-hidden rounded-2xl jd-glass border border-line/75 transition-[border-color,box-shadow,translate] duration-300 hover:border-line-strong hover:shadow-[0_18px_40px_-16px_color-mix(in_srgb,var(--card-c,var(--jd-accent))_26%,transparent)] ${className}`}
      {...(props as any)}
    >
      {/* Dynamic Cursor Spotlight Radial Overlay */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 z-0"
        style={{ background: backgroundGradient }}
      />

      {/* Dynamic Cursor Spotlight Border Accent (masked to a 1px ring) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl p-px opacity-0 transition-opacity duration-300 group-hover:opacity-100 z-0"
        style={{
          background: borderGradient,
          maskImage: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskImage: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          maskComposite: 'exclude',
          WebkitMaskComposite: 'xor',
        }}
      />

      {/* Card Content with Relative Depth */}
      <div className="relative z-10 h-full flex flex-col justify-between gap-5">
        {children}
      </div>
    </motion.div>
  );
};
