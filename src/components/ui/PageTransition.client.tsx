"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export function PageTransition({ children }: Props) {
  const pathname = usePathname();
  const reduce = useReducedMotion();

  // Admin pages skip transitions — staff workflow should be immediate.
  const isAdmin = pathname?.startsWith("/admin");

  if (reduce || isAdmin) {
    return <>{children}</>;
  }

  // Opacity-only (animating `y` would set transform on the wrapper and
  // break TopNav's `position: fixed`).
  //
  // `mode="popLayout"` so the exiting page positions absolutely and the new
  // page mounts on top instead of waiting. Without popLayout you get a
  // visible flash to the surface color in the gap between exit and enter.
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
