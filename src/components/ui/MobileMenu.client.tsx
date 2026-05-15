"use client";

import { useState } from "react";
import { Link } from "next-view-transitions";
import { cn } from "@/lib/cn";

interface Props {
  links: { label: string; href: string }[];
}

export function MobileMenu({ links }: Props) {
  const [open, setOpen] = useState(false);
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
          "fixed inset-0 top-16 z-40 bg-surface px-margin-mobile transition-opacity duration-300 md:hidden",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-6 py-8">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="font-display text-headline-sm text-on-surface"
            >
              {l.label}
            </Link>
          ))}
          <div className="mt-4 flex gap-4 border-t border-outline-variant pt-6 text-label-caps uppercase">
            <Link href="/admin" onClick={() => setOpen(false)} className="text-on-surface-variant">
              Admin sign-in
            </Link>
            <Link
              href="/reserve"
              onClick={() => setOpen(false)}
              className="text-on-surface-variant"
            >
              Your collection
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
