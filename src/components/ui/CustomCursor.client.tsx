"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Two-part cursor: a tight oak dot that tracks the pointer 1:1 and a larger
 * ring that lags slightly behind via per-frame lerp. Over interactive
 * elements (a, button, [role=button], etc.) the ring swells + tints and the
 * dot shrinks.
 *
 * Each cursor element is a *wrapper* whose translate is updated imperatively
 * each frame, with an *inner* element that handles the React-controlled
 * scale/color so the two transforms don't fight.
 *
 * Self-disables on coarse-pointer devices (touch) and when the user has
 * prefers-reduced-motion set.
 */
export function CustomCursor() {
  const dotWrapRef = useRef<HTMLDivElement>(null);
  const ringWrapRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fineMouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fineMouse || reduced) return;

    document.documentElement.classList.add("custom-cursor");
    setEnabled(true);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let raf = 0;
    let entered = false;

    function setOpacity(v: string) {
      dotWrapRef.current?.style.setProperty("opacity", v);
      ringWrapRef.current?.style.setProperty("opacity", v);
    }

    function onMove(e: MouseEvent) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotWrapRef.current) {
        dotWrapRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
      if (!entered) {
        entered = true;
        setOpacity("1");
      }
    }
    function onLeave() {
      entered = false;
      setOpacity("0");
    }

    function tick() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      if (ringWrapRef.current) {
        ringWrapRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    }

    const INTERACTIVE =
      'a, button, [role="button"], summary, label, input[type="submit"], input[type="button"]';
    function onOver(e: MouseEvent) {
      const t = e.target as Element | null;
      setHovering(!!t?.closest?.(INTERACTIVE));
    }
    function onDown() {
      setPressed(true);
    }
    function onUp() {
      setPressed(false);
    }

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseover", onOver);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      document.documentElement.classList.remove("custom-cursor");
    };
  }, []);

  if (!enabled) return null;

  const ringScale = hovering ? (pressed ? 1.6 : 1.9) : pressed ? 0.7 : 1;
  const dotScale = hovering ? 0 : pressed ? 0.6 : 1;

  return (
    <>
      {/* Dot wrapper: position via translate. Inner: scale + color via React. */}
      {/* mix-blend-difference makes the cursor auto-invert against whatever
          is behind it — visible on dark backgrounds, on secondary buttons,
          on images, everywhere. */}
      <div
        ref={dotWrapRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[10001] opacity-0 mix-blend-difference"
        style={{ transform: "translate3d(-100px, -100px, 0)", willChange: "transform" }}
      >
        <div
          className="h-1.5 w-1.5 rounded-full bg-white transition-transform duration-200 ease-out"
          style={{ transform: `translate(-50%, -50%) scale(${dotScale})`, willChange: "transform" }}
        />
      </div>
      <div
        ref={ringWrapRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[10001] opacity-0 mix-blend-difference"
        style={{ transform: "translate3d(-100px, -100px, 0)", willChange: "transform" }}
      >
        <div
          className="h-8 w-8 rounded-full border border-white transition-transform duration-200 ease-out"
          style={{ transform: `translate(-50%, -50%) scale(${ringScale})`, willChange: "transform" }}
        />
      </div>
      <style jsx global>{`
        :root.custom-cursor,
        :root.custom-cursor body,
        :root.custom-cursor a,
        :root.custom-cursor button,
        :root.custom-cursor [role="button"],
        :root.custom-cursor input,
        :root.custom-cursor textarea,
        :root.custom-cursor select,
        :root.custom-cursor label {
          cursor: none !important;
        }
      `}</style>
    </>
  );
}
