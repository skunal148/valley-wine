"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  /** 0..1 — how strongly the wrapped element pulls toward the cursor when in range. */
  strength?: number;
  /** Distance in px at which the magnetic effect begins. */
  range?: number;
  className?: string;
}

/**
 * Wraps an element so that, when the cursor approaches within `range` px,
 * the element gently translates toward the pointer with strength scaled by
 * proximity. Released when the cursor moves outside the range — the element
 * lerps back to rest.
 *
 * Disabled on coarse-pointer devices (touch) and prefers-reduced-motion.
 * The container is inline-block so it preserves layout flow next to other
 * inline elements (e.g., a row of CTAs).
 */
export function MagneticWrap({ children, strength = 0.3, range = 120, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof window === "undefined" ||
      !matchMedia("(hover: hover) and (pointer: fine)").matches ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;
    let raf = 0;

    function onMove(e: MouseEvent) {
      const rect = el!.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < range) {
        const t = 1 - dist / range; // 1 at center, 0 at edge of range
        targetX = dx * strength * t;
        targetY = dy * strength * t;
      } else {
        targetX = 0;
        targetY = 0;
      }
    }

    function tick() {
      currX += (targetX - currX) * 0.18;
      currY += (targetY - currY) * 0.18;
      if (el) {
        el.style.transform = `translate3d(${currX.toFixed(2)}px, ${currY.toFixed(2)}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    }

    window.addEventListener("mousemove", onMove);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
    };
  }, [strength, range]);

  return (
    <div
      ref={ref}
      className={`inline-block ${className ?? ""}`}
      style={{ willChange: "transform" }}
    >
      {children}
    </div>
  );
}
