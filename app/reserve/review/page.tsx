"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ReserveStepper } from "@/components/ui/ReserveStepper";
import { OrderSummary } from "../OrderSummary.client";
import {
  clearCart,
  clearDraft,
  getCart,
  getDraft,
  type CartItem,
  type ReserveDraft,
} from "@/lib/cart/store";

const PICKUP_LABEL: Record<string, string> = {
  "today-evening": "Today, evening",
  tomorrow: "Tomorrow",
  "this-weekend": "This weekend",
};

export default function ReserveStep3() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem | null>(null);
  const [draft, setDraftLocal] = useState<ReserveDraft>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const c = getCart();
    const d = getDraft();
    if (!c) {
      router.replace("/reserve");
      return;
    }
    if (!d.email || !d.customerName || !d.phone || !d.pickupWindow) {
      router.replace(
        d.email && d.customerName && d.phone ? "/reserve/pickup" : "/reserve",
      );
      return;
    }
    setCart(c);
    setDraftLocal(d);
  }, [router]);

  async function submit() {
    if (!cart || !draft.email || !draft.customerName || !draft.phone || !draft.pickupWindow) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: cart.slug,
          customerName: draft.customerName,
          email: draft.email,
          phone: draft.phone,
          pickupWindow: draft.pickupWindow,
          notes: draft.notes || undefined,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(payload.error || "Something went wrong.");
        setSubmitting(false);
        return;
      }
      clearCart();
      clearDraft();
      router.push(payload.redirectTo);
    } catch {
      setError("Couldn't reach the store. Please try again.");
      setSubmitting(false);
    }
  }

  if (!cart || !draft.email) return null;

  return (
    <>
      <ReserveStepper current={3} />
      <h1 className="mt-12 font-display text-headline-md md:text-display-lg-mobile">
        Review your reservation.
      </h1>

      <div className="mt-12 grid gap-12 md:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <section className="rounded bg-surface-container p-6">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-headline-sm">Contact</h2>
              <Link
                href="/reserve"
                className="text-label-caps uppercase text-on-surface-variant transition-colors duration-300 hover:text-secondary"
              >
                Edit
              </Link>
            </div>
            <dl className="mt-4 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-body-md">
              <dt className="text-on-surface-variant">Name</dt>
              <dd className="text-on-surface">{draft.customerName}</dd>
              <dt className="text-on-surface-variant">Email</dt>
              <dd className="text-on-surface">{draft.email}</dd>
              <dt className="text-on-surface-variant">Phone</dt>
              <dd className="text-on-surface">{draft.phone}</dd>
            </dl>
          </section>

          <section className="rounded bg-surface-container p-6">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-headline-sm">Pickup</h2>
              <Link
                href="/reserve/pickup"
                className="text-label-caps uppercase text-on-surface-variant transition-colors duration-300 hover:text-secondary"
              >
                Edit
              </Link>
            </div>
            <dl className="mt-4 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-body-md">
              <dt className="text-on-surface-variant">When</dt>
              <dd className="text-on-surface">
                {PICKUP_LABEL[draft.pickupWindow!] ?? draft.pickupWindow}
              </dd>
              {draft.notes && (
                <>
                  <dt className="text-on-surface-variant">Notes</dt>
                  <dd className="text-on-surface">{draft.notes}</dd>
                </>
              )}
            </dl>
          </section>

          <p className="text-label-caps uppercase text-on-surface-variant/80">
            By submitting, you confirm you&rsquo;re 21+ and that payment happens at the register on
            pickup.
          </p>

          {error && (
            <p
              role="alert"
              className="rounded bg-error-container px-4 py-3 text-body-md text-on-error-container"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-between pt-4">
            <Button href="/reserve/pickup" variant="ghost">
              Back
            </Button>
            <Button onClick={submit} variant="primary" disabled={submitting}>
              {submitting ? "Holding…" : "Confirm reservation"}
            </Button>
          </div>
        </div>
        <OrderSummary />
      </div>
    </>
  );
}
