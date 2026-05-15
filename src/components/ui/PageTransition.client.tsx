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

  // Opacity-only — animating `y` would set `transform` on this wrapper, which
  // would break `position: fixed` descendants (the TopNav). Keep this clean.
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
