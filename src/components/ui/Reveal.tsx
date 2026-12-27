import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** Rises a section in (lift and a slight scale) the first time it nears the viewport; instant under reduced motion. */
export const Reveal: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 32, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      // Plays as the section's top edge enters the viewport (visible motion); sections above the fold are
      // pre-revealed so anchor jumps upward never land on blank space. No filter here: a filter on this wrapper
      // would trap the fixed-position modals rendered inside sections.
      viewport={{ once: true, amount: 0, margin: '200px 0px -40px 0px' }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
};
