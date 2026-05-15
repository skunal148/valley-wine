"use client";

import { useEffect, useState } from "react";
import { Link } from "next-view-transitions";
import { getCart } from "@/lib/cart/store";

export function EmptyCart() {
  const [empty, setEmpty] = useState<boolean | null>(null);
  useEffect(() => {
    setEmpty(getCart() === null);
  }, []);
  if (empty === null) return null;
  if (empty === false) return null;
  return (
    <div className="rounded bg-surface-container p-12 text-center">
      <p className="font-display text-headline-sm">Pick a bottle first.</p>
      <p className="mt-3 text-body-md text-on-surface-variant">
        Choose something from the collection, then come back.
      </p>
      <Link
        href="/collections"
        className="mt-8 inline-block rounded bg-secondary px-6 py-3.5 text-button-text uppercase text-on-secondary transition-colors duration-300 hover:bg-tertiary"
      >
        Browse the collection
      </Link>
    </div>
  );
}
