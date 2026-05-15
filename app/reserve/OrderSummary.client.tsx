"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Link } from "next-view-transitions";
import { getCart, type CartItem } from "@/lib/cart/store";

export function OrderSummary() {
  const [cart, setCartState] = useState<CartItem | null>(null);
  useEffect(() => {
    setCartState(getCart());
    function sync() {
      setCartState(getCart());
    }
    window.addEventListener("vws:cart-changed", sync);
    return () => window.removeEventListener("vws:cart-changed", sync);
  }, []);

  if (!cart) return null;

  return (
    <aside className="rounded bg-surface-container p-6">
      <h2 className="font-display text-headline-sm">Order Summary</h2>
      <div className="mt-6 flex items-center gap-4">
        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded bg-surface-container-low">
          <Image
            src={cart.heroPhoto}
            alt={cart.name}
            fill
            sizes="64px"
            className="object-contain p-1.5"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-body-lg text-on-surface">{cart.name}</p>
          <p className="text-label-caps uppercase text-on-surface-variant">Qty: {cart.qty}</p>
        </div>
        <p className="text-body-md text-secondary">{cart.priceDollars}</p>
      </div>
      <dl className="mt-6 space-y-2 border-t border-outline-variant pt-6 text-body-md">
        <div className="flex justify-between">
          <dt className="text-on-surface">Subtotal</dt>
          <dd className="text-on-surface">{cart.priceDollars}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-on-surface-variant">Payment</dt>
          <dd className="text-on-surface-variant">Pay at the register</dd>
        </div>
      </dl>
      <Link
        href={`/c/${cart.slug}`}
        className="mt-6 inline-block text-label-caps uppercase text-on-surface-variant transition-colors duration-300 hover:text-secondary"
      >
        Edit selection
      </Link>
    </aside>
  );
}
