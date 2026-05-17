"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

interface Props {
  links: { label: string; href: string }[];
}

export function MobileMenu({ links }: Props) {
  const [open, setOpen] = useState(false);

  // Lock body scroll while the menu is open so the page behind the overlay
  // doesn't scroll under the user's finger.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="text-on-surface md:hidden"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        <svg
          className="h-6 w-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          {open ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5"
            />
          )}
        </svg>
      </button>
      <div
        className={cn(
          "fixed inset-0 top-16 z-40 overflow-y-auto bg-[rgba(18,20,18,0.92)] px-margin-mobile backdrop-blur-xl backdrop-saturate-150 transition-opacity duration-300 supports-[backdrop-filter]:bg-[rgba(18,20,18,0.7)] md:hidden",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-2 py-6">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block py-3 font-display text-headline-md text-on-surface transition-colors duration-200 hover:text-secondary"
            >
              {l.label}
            </Link>
          ))}
          <div className="mt-4 flex flex-col gap-1 border-t border-outline-variant pt-4">
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="block py-3 text-label-caps uppercase text-on-surface-variant transition-colors duration-200 hover:text-secondary"
            >
              Admin sign-in
            </Link>
            <Link
              href="/reserve"
              onClick={() => setOpen(false)}
              className="block py-3 text-label-caps uppercase text-on-surface-variant transition-colors duration-200 hover:text-secondary"
            >
              Your collection
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
