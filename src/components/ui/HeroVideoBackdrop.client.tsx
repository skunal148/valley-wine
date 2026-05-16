"use client";

import { useEffect, useRef } from "react";

/**
 * Looping, blurred whiskey video behind the hero.
 *
 * Two cost-control measures keep scrolling smooth:
 *   1) IntersectionObserver pauses the <video> when the hero leaves the
 *      viewport — decoding stops, so scrolling back doesn't have to
 *      catch up a throttled media pipeline.
 *   2) The video is placed on its own compositor layer via translateZ(0)
 *      with will-change hints, so the heavy CSS blur isn't re-rasterized
 *      with the page on every scroll frame.
 */
export function HeroVideoBackdrop() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: 0 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      aria-hidden
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
      poster="/hero/whiskey-hero.webp"
      className="absolute inset-0 h-full w-full scale-110 object-cover opacity-55 blur-md"
      style={{
        transform: "translateZ(0) scale(1.1)",
        willChange: "transform",
        backfaceVisibility: "hidden",
      }}
    >
      <source src="/video/whiskey.mp4" type="video/mp4" />
    </video>
  );
}
