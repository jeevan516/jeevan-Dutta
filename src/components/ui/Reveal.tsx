import React from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';

// JD motion: the --jd-ease curve from jd.css, short travel, once per element.
const JD_EASE = [0.2, 0.7, 0.2, 1] as const;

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

const groupVariants: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.35, ease: JD_EASE } },
};

type StaggerTag = 'div' | 'ul' | 'ol' | 'dl' | 'tbody';
type ItemTag = 'div' | 'li' | 'tr';

/**
 * A list whose children (StaggerItem) rise in one after another the first time the list scrolls into
 * view. Under prefers-reduced-motion everything renders in place with no motion.
 */
export const Stagger: React.FC<{ as?: StaggerTag; className?: string; children: React.ReactNode }> = ({
  as = 'div',
  className,
  children,
}) => {
  const reduce = useReducedMotion();
  const Tag = motion[as] as typeof motion.div;
  return (
    <Tag
      className={className}
      variants={groupVariants}
      initial={reduce ? false : 'hidden'}
      whileInView="shown"
      viewport={{ once: true, amount: 0, margin: '0px 0px -60px 0px' }}
    >
      {children}
    </Tag>
  );
};

export const StaggerItem: React.FC<{ as?: ItemTag; className?: string; children: React.ReactNode }> = ({
  as = 'div',
  className,
  children,
}) => {
  const Tag = motion[as] as typeof motion.div;
  return (
    <Tag className={className} variants={itemVariants}>
      {children}
    </Tag>
  );
};
