"use client";

import { useEffect, useRef, useState } from "react";

const SESSION_KEY = "vws_intro_played";
const VIDEO_SRC = "/video/mp_.mp4";

/**
 * First-load intro: full-bleed video that plays once per browser session and
 * fades into the site. We dismiss on three triggers — video ended, user
 * clicked Skip, or a hard fallback timer in case the video stalls — so the
 * site is always reachable.
 *
 * sessionStorage is the gate: a fresh tab plays it again, but in-app
 * navigations (history pushes within the SPA) don't trigger another replay.
 *
 * Rendered above the AgeGate (z-[10000]) and CustomCursor (z-[10001]) so it
 * owns the screen until it dismisses itself.
 */
export function IntroVideo() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [dismissing, setDismissing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setMounted(true);
    if (typeof window === "undefined") return;
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
    } catch {
      // sessionStorage can throw in private mode — fall through and show
      // the intro; it's not the end of the world if a private-mode user
      // sees it on every nav.
    }
    setVisible(true);
    // Lock page scroll so the video has the screen.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Hard fallback: if the video never reports ended (network stall, codec
  // issue, autoplay refused), dismiss after 10s so the site is reachable.
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => dismiss(), 10_000);
    return () => window.clearTimeout(timer);
  }, [visible]);

  function dismiss() {
    if (dismissing) return;
    setDismissing(true);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* private mode — no-op */
    }
    // After the fade-out transition, unmount.
    window.setTimeout(() => setVisible(false), 600);
  }

  if (!mounted || !visible) return null;

  return (
    <div
      aria-hidden
      data-intro-video
      className={`fixed inset-0 z-[10500] bg-black transition-opacity duration-500 ${
        dismissing ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      onClick={dismiss}
    >
      <video
        ref={videoRef}
        className="h-full w-full object-cover"
        src={VIDEO_SRC}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={dismiss}
        onError={dismiss}
      />
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          dismiss();
        }}
        className="absolute bottom-8 right-8 rounded border border-white/40 px-4 py-2 text-label-caps uppercase text-white/80 transition-colors duration-200 hover:border-white hover:text-white"
      >
        Skip
      </button>
    </div>
  );
}
