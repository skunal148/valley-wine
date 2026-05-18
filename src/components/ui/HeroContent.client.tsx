"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Button } from "./Button";
import { MagneticWrap } from "./MagneticWrap.client";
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
  align?: "center" | "left";
}

export function HeroContent({
  kicker,
  headline,
  subhead,
  primaryCta,
  secondaryCta,
  align = "center",
}: Props) {
  const reduce = useReducedMotion();
  const skipInitial = reduce;

  const item = skipInitial
    ? { initial: false as const, animate: { opacity: 1, y: 0 } }
    : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };
  const transition = (delay: number) =>
    skipInitial ? { duration: 0 } : { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const };

  const isLeft = align === "left";
  const wrapper = isLeft ? "max-w-xl text-left" : "mx-auto max-w-2xl text-center";
  const subheadCls = isLeft
    ? "mt-6 max-w-xl text-body-lg text-on-surface-variant"
    : "mx-auto mt-6 max-w-xl text-body-lg text-on-surface-variant";
  const ctaCls = isLeft
    ? "mt-10 flex flex-wrap gap-4"
    : "mt-10 flex flex-wrap justify-center gap-4";

  return (
    <div className={wrapper}>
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
      <motion.p {...item} transition={transition(0.8)} className={subheadCls}>
        {subhead}
      </motion.p>
      <motion.div {...item} transition={transition(0.95)} className={ctaCls}>
        <MagneticWrap strength={0.35} range={130}>
          <Button href={primaryCta.href} variant="primary">
            {primaryCta.label}
          </Button>
        </MagneticWrap>
        <MagneticWrap strength={0.25} range={110}>
          <Button href={secondaryCta.href} variant="ghost">
            {secondaryCta.label}
          </Button>
        </MagneticWrap>
      </motion.div>
      {/* Credibility ribbon — three facts about the shop, set in display
          serif with caps subtitles. Reads like a magazine pull-quote and
          gives the hero substance beyond the headline. */}
      <motion.dl
        {...item}
        transition={transition(1.1)}
        className={
          isLeft
            ? "mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-outline-variant pt-6"
            : "mx-auto mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-outline-variant pt-6"
        }
      >
        <div>
          <dt className="font-display text-headline-md text-secondary">1942</dt>
          <dd className="mt-1 text-label-caps uppercase text-on-surface-variant">
            On the block
          </dd>
        </div>
        <div>
          <dt className="font-display text-headline-md text-secondary">30</dt>
          <dd className="mt-1 text-label-caps uppercase text-on-surface-variant">
            Hand-picked labels
          </dd>
        </div>
        <div>
          <dt className="font-display text-headline-md text-secondary">3rd</dt>
          <dd className="mt-1 text-label-caps uppercase text-on-surface-variant">
            Generation behind the counter
          </dd>
        </div>
      </motion.dl>
    </div>
  );
}
