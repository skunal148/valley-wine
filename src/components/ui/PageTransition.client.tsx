"use client";

import type { ReactNode } from "react";

/**
 * Page transitions are intentionally disabled. Every effect tried so far
 * (opacity crossfade, mode=wait, mode=popLayout, curtain sweep) either felt
 * janky on its own or got in the way of the in-page motion (hero stagger,
 * scroll reveals). Instant navigation is cleaner.
 *
 * The component remains as the integration point in case we want to layer
 * something subtle later (e.g., a 150ms blur fade or the native View
 * Transitions API).
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
