import React from 'react';
import { motion } from 'framer-motion';

/**
 * Thin muted-red rule under a section title that draws in (scaleX) once, when it scrolls into view.
 * MotionConfig reducedMotion="user" in App.tsx skips the transform, so it is static under reduced motion.
 */
export const BloodRule: React.FC<{ className?: string }> = ({ className = '' }) => (
  <motion.span
    aria-hidden="true"
    className={`blood-rule ${className}`}
    initial={{ scaleX: 0 }}
    whileInView={{ scaleX: 1 }}
    viewport={{ once: true, amount: 1 }}
    transition={{ duration: 0.7, ease: [0.6, 0, 0.2, 1] }}
  />
);
