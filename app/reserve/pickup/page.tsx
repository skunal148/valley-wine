"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ReserveStepper } from "@/components/ui/ReserveStepper";
import { OrderSummary } from "../OrderSummary.client";
import { getCart, getDraft, setDraft } from "@/lib/cart/store";

const OPTIONS = [
  { value: "today-evening", label: "Today, evening" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "this-weekend", label: "This weekend" },
];

export default function ReserveStep2() {
  const router = useRouter();
  const [pickupWindow, setPickupWindow] = useState<string>("tomorrow");
  const [notes, setNotes] = useState<string>("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getCart()) {
      router.replace("/reserve");
      return;
    }
    const draft = getDraft();
    if (!draft.email) {
      router.replace("/reserve");
      return;
    }
    setPickupWindow(draft.pickupWindow ?? "tomorrow");
    setNotes(draft.notes ?? "");
    setReady(true);
  }, [router]);

  function back() {
    router.push("/reserve");
  }
  function next() {
    setDraft({
      pickupWindow: pickupWindow as "today-evening" | "tomorrow" | "this-weekend",
      notes,
    });
    router.push("/reserve/review");
  }

  if (!ready) return null;

  return (
    <>
      <ReserveStepper current={2} />
      <h1 className="mt-12 font-display text-headline-md md:text-display-lg-mobile">
        Pickup details.
      </h1>
      <p className="mt-3 text-body-md text-on-surface-variant">
        Tell us when you&rsquo;ll swing by.
      </p>

      <div className="mt-12 grid gap-12 md:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <Field label="Pickup window" htmlFor="pickup" required>
            <SegmentedControl
              ariaLabel="Pickup window"
              options={OPTIONS}
              value={pickupWindow}
              onChange={setPickupWindow}
            />
          </Field>
          <Field label="Anything else?" htmlFor="notes" hint="Optional.">
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full resize-y appearance-none border-0 border-b border-outline-variant bg-transparent px-0 py-2 text-body-md text-on-surface placeholder:text-on-surface-variant/50 focus:border-b-2 focus:border-secondary focus:outline-none focus:ring-0"
            />
          </Field>
          <div className="flex items-center justify-between pt-4">
            <Button onClick={back} variant="ghost">
              Back
            </Button>
            <Button onClick={next} variant="primary">
              Review
            </Button>
          </div>
        </div>
        <OrderSummary />
      </div>
    </>
  );
}
