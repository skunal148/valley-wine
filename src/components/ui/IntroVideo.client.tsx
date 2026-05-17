"use client";

import { useEffect } from "react";

const SESSION_KEY = "vws_intro_played";
// Long enough for the Sketchfab iframe to cold-load and play one pass
// of the pour animation before we fade out.
const HOLD_MS = 4500;
const FADE_MS = 700;

/**
 * Dismisses the server-rendered #intro-loader overlay. The overlay itself
 * lives in app/layout.tsx so it paints on the very first frame — this
 * component just handles the timed fade-out and writes the session flag
 * that suppresses the loader on subsequent in-tab navigations.
 *
 * If the session flag is already set, the inline head script will have
 * added `intro-played` to <html> before the overlay paints and this
 * component is a no-op.
 */
export function IntroLoaderDismiss() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const html = document.documentElement;
    if (html.classList.contains("intro-played")) return;

    const overlay = document.getElementById("intro-loader");
    if (!overlay) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const fadeTimer = window.setTimeout(() => {
      overlay.setAttribute("data-dismissing", "true");
    }, HOLD_MS);

    const doneTimer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* private mode — no-op */
      }
      html.classList.add("intro-played");
      document.body.style.overflow = previousOverflow;
    }, HOLD_MS + FADE_MS);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return null;
}
