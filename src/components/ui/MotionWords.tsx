"use client";

import { motion, useReducedMotion } from "framer-motion";

interface Props {
  text: string;
  className?: string;
  stagger?: number;
  delay?: number;
  /** Words listed here render in font-display italic (for editorial emphasis). */
  italic?: string[];
  /**
   * When true (default false), the component manages its own initial/animate state.
   * When false, it relies on variants cascading from a parent MotionStagger.
   */
  standalone?: boolean;
}

export function MotionWords({
  text,
  className,
  stagger = 0.08,
  delay = 0,
  italic = [],
  standalone = false,
}: Props) {
  const reduce = useReducedMotion();
  const words = text.split(/\s+/);
  const italicSet = new Set(italic.map((w) => w.toLowerCase().replace(/[^\w]/g, "")));

  if (reduce) {
    return (
      <span className={className}>
        {words.map((w, i) => {
          const stripped = w.toLowerCase().replace(/[^\w]/g, "");
          const isItalic = italicSet.has(stripped);
          return (
            <span key={i} className={isItalic ? "italic" : ""}>
              {w}
              {i < words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </span>
    );
  }

  const containerVariants = {
    hidden: {},
    show: {
      transition: { staggerChildren: stagger, delayChildren: delay },
    },
  };

  const wordVariants = {
    hidden: { opacity: 0, y: "0.6em" },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
    },
  };

  const wordList = words.map((w, i) => {
    const stripped = w.toLowerCase().replace(/[^\w]/g, "");
    const isItalic = italicSet.has(stripped);
    return (
      <motion.span
        key={`${i}-${w}`}
        className={`inline-block${isItalic ? " italic" : ""}`}
        variants={wordVariants}
      >
        {w}
        {i < words.length - 1 ? " " : ""}
      </motion.span>
    );
  });

  if (standalone) {
    return (
      <motion.span
        className={className}
        initial="hidden"
        animate="show"
        variants={containerVariants}
      >
        {wordList}
      </motion.span>
    );
  }

  // variant-only mode: inherits hidden/show state from a parent MotionStagger
  return (
    <motion.span className={className} variants={containerVariants}>
      {wordList}
    </motion.span>
  );
}
