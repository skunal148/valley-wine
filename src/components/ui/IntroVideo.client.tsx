"use client";

import { useEffect, useRef, useState, useCallback } from "react";

const SESSION_KEY = "vws_intro_played";
const VIDEO_SRC = "/video/mp_.mp4";

const BRAND_HOLD_MS = 1300;
const SKIP_REVEAL_MS = 2400;
const OUTRO_FADE_MS = 800;
const STALL_FALLBACK_MS = 13_000;

type Phase = "brand" | "video" | "outro" | "done";

/**
 * First-visit cinematic intro. The reader sees:
 *   1. Black canvas with a slow wordmark fade-in (~400ms)
 *   2. Wordmark holds for a beat (~1.3s total)
 *   3. Crossfade to the looping 720p clip, letterboxed on black with a
 *      vignette so the bright video edges bleed into the surface
 *   4. Skip Intro button fades in after ~2.4s — never visible while the
 *      wordmark is establishing the experience
 *   5. When the video ends, the whole layer fades to reveal the site
 *
 * sessionStorage gates repeat plays within the same tab so internal
 * navigations don't replay the intro. A hard fallback timer dismisses
 * the layer if the video stalls or autoplay is refused outright.
 */
export function IntroVideo() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<Phase>("brand");
  const [showSkip, setShowSkip] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const finish = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* private mode — no-op */
    }
    // Allow the outro fade to play before unmounting so the site doesn't
    // pop in behind a still-opaque layer.
    window.setTimeout(() => setVisible(false), OUTRO_FADE_MS + 100);
  }, []);

  const beginOutro = useCallback(() => {
    setPhase((current) => {
      if (current === "outro" || current === "done") return current;
      finish();
      return "outro";
    });
  }, [finish]);

  // Decide whether to show the intro at all, and lock body scroll while
  // it owns the screen.
  useEffect(() => {
    setMounted(true);
    if (typeof window === "undefined") return;
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
    } catch {
      /* fall through and show */
    }
    setVisible(true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Drive the phase progression once we're visible.
  useEffect(() => {
    if (!visible) return;
    const brandTimer = window.setTimeout(() => {
      setPhase("video");
      // Try to start playback; autoplay-with-muted is allowed in modern
      // browsers but private-mode quirks can still reject the call.
      videoRef.current?.play().catch(() => beginOutro());
    }, BRAND_HOLD_MS);
    const skipTimer = window.setTimeout(() => setShowSkip(true), SKIP_REVEAL_MS);
    const stallTimer = window.setTimeout(() => beginOutro(), STALL_FALLBACK_MS);
    return () => {
      window.clearTimeout(brandTimer);
      window.clearTimeout(skipTimer);
      window.clearTimeout(stallTimer);
    };
  }, [visible, beginOutro]);

  if (!mounted || !visible) return null;

  const isOuting = phase === "outro" || phase === "done";

  return (
    <div
      data-intro-video
      aria-hidden
      className={`fixed inset-0 z-[10500] overflow-hidden bg-surface transition-opacity ease-out ${
        isOuting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{ transitionDuration: `${OUTRO_FADE_MS}ms` }}
    >
      {/* SVG filter: maps each pixel's brightness to its alpha so the
          video's white studio background becomes fully transparent while
          the dark bottle and red wine splash stay opaque. Out_a is
          1 - (R+G+B)/3, then sharpened with feComponentTransfer's gamma
          so mid-grays don't bleed too much. */}
      <svg
        aria-hidden
        style={{ position: "absolute", width: 0, height: 0 }}
      >
        <defs>
          <filter id="intro-knockout-white">
            <feColorMatrix
              type="matrix"
              values="
                1 0 0 0 0
                0 1 0 0 0
                0 0 1 0 0
                -0.333 -0.333 -0.333 0 1.05"
            />
            <feComponentTransfer>
              <feFuncA type="gamma" amplitude="1" exponent="0.6" offset="0" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>
      {/* Faint film-grain panel — pure CSS, kept extremely subtle. */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay [background-image:url('data:image/svg+xml;utf8,<svg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%22200%22%20height=%22200%22><filter%20id=%22n%22><feTurbulence%20type=%22fractalNoise%22%20baseFrequency=%220.9%22/></filter><rect%20width=%22100%25%22%20height=%22100%25%22%20filter=%22url(%23n)%22%20opacity=%220.6%22/></svg>')]" />

      {/* Wordmark layer: visible during the brand phase, fades out as the
          video fades in. Translates subtly upward on exit so the eye
          carries through to the video. */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center px-6 text-center transition-all duration-700 ease-out ${
          phase === "brand"
            ? "translate-y-0 opacity-100"
            : "-translate-y-2 opacity-0"
        }`}
      >
        <p className="text-label-caps uppercase text-secondary [letter-spacing:0.5em]">
          Established
        </p>
        <h1 className="mt-6 font-display text-display-lg-mobile font-normal leading-[1.05] text-on-surface md:text-display-lg">
          Valley Wine
          <br />
          <span className="italic text-on-surface-variant">&amp; Spirits</span>
        </h1>
        <div className="mt-6 h-px w-12 bg-secondary/60" />
        <p className="mt-6 text-label-caps uppercase text-on-surface-variant [letter-spacing:0.4em]">
          Naugatuck · 1942
        </p>
      </div>

      {/* Video layer: stays mounted from the start so it can pre-buffer,
          but holds opacity 0 until the brand phase ends. object-contain
          letterboxes on black instead of cropping the framed bottle. */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity ease-out ${
          phase === "video" ? "opacity-100" : "opacity-0"
        }`}
        style={{ transitionDuration: "900ms" }}
      >
        <video
          ref={videoRef}
          className="max-h-full max-w-full [filter:url(#intro-knockout-white)_contrast(1.05)_saturate(1.25)]"
          src={VIDEO_SRC}
          muted
          playsInline
          preload="auto"
          onEnded={beginOutro}
          onError={beginOutro}
        />
        {/* Soft warm pool behind the cutout subject — gives the bottle a
            stage to land on instead of floating in dead surface. */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_55%,_rgba(122,84,40,0.18)_0%,_transparent_60%)]" />
      </div>

      {/* Skip Intro. Hidden during the brand reveal so the experience
          isn't undercut by chrome the moment it begins. */}
      <button
        type="button"
        onClick={beginOutro}
        className={`absolute bottom-10 right-10 rounded-sm border border-white/25 px-4 py-2 text-label-caps uppercase text-white/60 backdrop-blur-sm transition-all duration-500 ease-out hover:border-white/70 hover:text-white/95 [letter-spacing:0.25em] ${
          showSkip && !isOuting ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        Skip intro
      </button>
    </div>
  );
}
