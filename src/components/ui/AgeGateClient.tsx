"use client";

import { useEffect, useRef, useState } from "react";
import { isAgeConfirmed, setAgeConfirmed } from "@/lib/legal/age-gate";

export function AgeGateClient() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    if (!isAgeConfirmed()) setOpen(true);
  }, []);

  // Scroll lock + initial focus when the modal opens.
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    confirmButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // Keyboard handling: trap Tab inside the dialog; intercept Escape (no dismiss).
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        return;
      }
      if (e.key !== "Tab") return;
      const root = dialogRef.current;
      if (!root) return;
      const focusables = root.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function confirm() {
    setAgeConfirmed();
    setOpen(false);
  }

  if (!mounted || !open) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      className="fixed inset-0 z-[10000] grid place-items-center bg-surface-container-lowest/95 backdrop-blur-md p-6 text-on-surface"
    >
      <div className="max-w-md text-center">
        <p className="text-label-caps uppercase text-secondary">A quick check</p>
        <h2
          id="age-gate-title"
          className="mt-3 font-display text-headline-md md:text-display-lg-mobile"
        >
          Are you 21 or older?
        </h2>
        <p className="mt-4 text-body-md text-on-surface-variant">
          We sell wine, spirits, and beer. Connecticut law requires us to ask.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <button
            ref={confirmButtonRef}
            onClick={confirm}
            className="rounded bg-secondary px-6 py-3.5 text-button-text uppercase text-on-secondary transition-colors duration-300 hover:bg-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            Yes, I am
          </button>
          <a
            href="https://www.responsibility.org/"
            className="rounded border border-on-surface px-6 py-3.5 text-button-text uppercase text-on-surface transition-colors duration-300 hover:border-secondary hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            No, take me away
          </a>
        </div>
        <p className="mt-6 text-label-caps uppercase text-on-surface-variant/70">
          Please drink responsibly. We do not sell to anyone under 21.
        </p>
      </div>
    </div>
  );
}
