"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect } from "react";
import { Button } from "./Button";
import { MotionWords } from "./MotionWords";

interface CTA {
  label: string;
  href: string;
}

interface Props {
  kicker: string;
  headline: string;
  subhead: string;
  primaryCta: CTA;
  secondaryCta: CTA;
}

/**
 * Page-load-scoped flag. The stagger animation runs once per full page load.
 * Subsequent mounts (e.g., the user navigates away to /collections and back
 * to /) skip the initial state and render the hero in its resolved position.
 * A real refresh resets the flag because the JS module is re-evaluated.
 */
let hasAnimatedOnce = false;

export function HeroContent({ kicker, headline, subhead, primaryCta, secondaryCta }: Props) {
  const reduce = useReducedMotion();
  const skipInitial = reduce || hasAnimatedOnce;

  useEffect(() => {
    hasAnimatedOnce = true;
  }, []);

  const item = skipInitial
    ? { initial: false as const, animate: { opacity: 1, y: 0 } }
    : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };
  const transition = (delay: number) =>
    skipInitial ? { duration: 0 } : { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div className="mx-auto max-w-2xl text-center">
      <motion.span
        {...item}
        transition={transition(0)}
        className="inline-flex items-center rounded-sm border border-secondary px-4 py-1.5 text-label-caps uppercase text-secondary"
      >
        {kicker}
      </motion.span>
      <h1
        id="hero-headline"
        className="mt-8 font-display text-display-lg-mobile leading-[1.1] md:text-display-lg"
      >
        {skipInitial ? (
          <span>{headline}</span>
        ) : (
          <MotionWords text={headline} stagger={0.09} delay={0.15} standalone />
        )}
      </h1>
      <motion.p
        {...item}
        transition={transition(0.8)}
        className="mx-auto mt-6 max-w-xl text-body-lg text-on-surface-variant"
      >
        {subhead}
      </motion.p>
      <motion.div
        {...item}
        transition={transition(0.95)}
        className="mt-10 flex flex-wrap justify-center gap-4"
      >
        <Button href={primaryCta.href} variant="primary">
          {primaryCta.label}
        </Button>
        <Button href={secondaryCta.href} variant="ghost">
          {secondaryCta.label}
        </Button>
      </motion.div>
    </div>
  );
}
