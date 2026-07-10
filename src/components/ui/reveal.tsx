"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** Stagger position when several Reveals sit in a row. */
  delay?: number;
  className?: string;
  y?: number;
};

/**
 * Fade-and-rise on first scroll into view. Honours prefers-reduced-motion by
 * rendering the final state immediately rather than animating to it.
 */
export function Reveal({ children, delay = 0, className, y = 24 }: RevealProps) {
  const reduced = useReducedMotion();

  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
