"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import type { ProductView } from "@/lib/db/products";

interface Props {
  product: ProductView;
  showCategory?: boolean;
}

const MAX_TILT_DEG = 8;

export function ProductCard({ product, showCategory = false }: Props) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  const eyebrow = product.region
    ? product.region.toUpperCase()
    : showCategory
      ? product.category
      : null;

  // Merchandising tag, single slot so the card doesn't get noisy. "New"
  // takes priority because it's the more time-sensitive signal; bottles
  // older than the window fall back to "Staff pick" when featured.
  const tag = product.isNew
    ? { label: "New this week", tone: "new" as const }
    : product.featured
      ? { label: "Staff pick", tone: "pick" as const }
      : null;

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5; // -0.5..0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rotY = px * 2 * MAX_TILT_DEG;
    const rotX = -py * 2 * MAX_TILT_DEG;
    el.style.transition = "transform 80ms linear";
    el.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    // Image counter-parallax: shifts opposite the tilt for a depth illusion.
    if (imageRef.current) {
      imageRef.current.style.transition = "transform 80ms linear";
      imageRef.current.style.transform = `translate3d(${px * 14}px, ${py * 14}px, 0) scale(1.04)`;
    }
  }

  function onLeave() {
    const el = tiltRef.current;
    if (el) {
      el.style.transition = "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)";
      el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    }
    if (imageRef.current) {
      imageRef.current.style.transition = "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)";
      imageRef.current.style.transform = "translate3d(0, 0, 0) scale(1)";
    }
  }

  return (
    <Link href={`/c/${product.slug}`} className="group block" style={{ perspective: "900px" }}>
      <div
        ref={tiltRef}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="relative aspect-[3/4] overflow-hidden rounded bg-surface-container will-change-transform"
        style={{ transformStyle: "preserve-3d" }}
      >
        {tag && (
          <span
            className={
              tag.tone === "new"
                ? "absolute left-4 top-4 z-10 inline-flex items-center rounded-sm bg-secondary px-2 py-1 text-label-caps uppercase text-on-secondary"
                : "absolute left-4 top-4 z-10 inline-flex items-center rounded-sm border border-secondary px-2 py-1 text-label-caps uppercase text-secondary"
            }
          >
            {tag.label}
          </span>
        )}
        <div ref={imageRef} className="absolute inset-0 will-change-transform">
          <Image
            src={product.heroPhoto}
            alt={product.name}
            fill
            sizes="(min-width: 1280px) 20vw, (min-width: 768px) 33vw, 50vw"
            className="object-contain p-10"
          />
        </div>
      </div>
      <div className="mt-6 text-center">
        <h3 className="font-display text-headline-sm text-on-surface">{product.name}</h3>
        {eyebrow && (
          <p className="mt-2 text-label-caps uppercase text-on-surface-variant">{eyebrow}</p>
        )}
        <p className="mt-3 text-body-md text-secondary">{product.priceDollars}</p>
      </div>
    </Link>
  );
}
