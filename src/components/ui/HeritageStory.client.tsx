"use client";

import { useMotionValueEvent, useScroll, motion, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import dynamic from "next/dynamic";
import heritage from "@/content/heritage.json";

const HeritageScene = dynamic(
  () => import("./HeritageScene.client").then((m) => m.HeritageScene),
  { ssr: false },
);

interface Beat {
  heading: string;
  body: string;
}

export function HeritageStory() {
  const containerRef = useRef<HTMLDivElement>(null);
  // Shared ref read by the R3F useFrame loop — avoids re-renders for every
  // scroll tick.
  const scrollRef = useRef(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    scrollRef.current = v;
  });

  const beats = heritage.beats as Beat[];

  return (
    <div ref={containerRef} className="relative">
      <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-16">
        {/* Left column: scrolling story beats. The kicker rides above the
            first beat's heading instead of floating at the top of the
            column with nothing under it. */}
        <div>
          {beats.map((beat, i) => (
            <Beat
              key={i}
              beat={beat}
              index={i}
              kicker={i === 0 ? heritage.kicker : undefined}
            />
          ))}
        </div>
        {/* Right column: pinned 3D scene. The sticky child holds the canvas at
            top:6rem (clears the fixed nav) and is the same height as the
            viewport minus the nav, so it stays in the same place visually as
            the user scrolls through every beat. */}
        <div className="relative hidden md:block">
          <div className="sticky top-16 h-[calc(100vh-4rem)]">
            <HeritageScene scrollRef={scrollRef} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Beat({
  beat,
  index,
  kicker,
}: {
  beat: Beat;
  index: number;
  kicker?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <section
      className="flex min-h-[85vh] flex-col justify-center"
      aria-label={`Chapter ${index + 1}: ${beat.heading}`}
    >
      {kicker && (
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: "-30% 0px -30% 0px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 text-label-caps uppercase text-secondary"
        >
          {kicker}
        </motion.p>
      )}
      <motion.h2
        initial={reduce ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, margin: "-30% 0px -30% 0px" }}
        transition={{ duration: 0.7, delay: kicker ? 0.15 : 0, ease: [0.22, 1, 0.36, 1] }}
        className="font-display text-headline-md leading-tight md:text-display-lg-mobile"
      >
        {beat.heading}
      </motion.h2>
      <motion.p
        initial={reduce ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, margin: "-30% 0px -30% 0px" }}
        transition={{ duration: 0.7, delay: kicker ? 0.3 : 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="mt-6 max-w-prose text-body-lg text-on-surface-variant"
      >
        {beat.body}
      </motion.p>
    </section>
  );
}
