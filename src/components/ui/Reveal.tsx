import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** Fades and lifts a section in the first time it scrolls into view (instant under reduced motion). */
export const Reveal: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      // Pre-reveal before a section enters the viewport so anchor jumps and fast scrolling never leave blank space.
      viewport={{ once: true, amount: 0, margin: '200px 0px 200px 0px' }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
};
