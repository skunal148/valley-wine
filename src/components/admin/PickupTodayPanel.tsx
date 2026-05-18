import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import type { PickupTodayItem } from "@/lib/db/analytics";

const PICKUP_LABEL: Record<string, string> = {
  "today-evening": "Today, evening",
  "today-afternoon": "Today, afternoon",
  "today-morning": "Today, morning",
  today: "Today",
};

interface Props {
  items: PickupTodayItem[];
}

/**
 * Action panel: who's coming in today. Surfaces the customer name,
 * product, pickup window, and current status so staff can pull bottles
 * off the shelf without scrolling the full reservations list. Each row
 * links into the detail page for that reservation.
 */
export function PickupTodayPanel({ items }: Props) {
  return (
    <section className="rounded border border-outline-variant bg-surface-container p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-headline-sm text-on-surface">Picking up today</h2>
        <p className="text-label-caps uppercase text-on-surface-variant">
          {items.length} {items.length === 1 ? "bottle" : "bottles"}
        </p>
      </div>
      {items.length === 0 ? (
        <p className="mt-6 text-body-md text-on-surface-variant">
          Nothing on the counter today.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-outline-variant">
          {items.map((r) => (
            <li key={r.id}>
              <Link
                href={`/admin/r/${r.id}`}
                className="grid grid-cols-[1fr_auto] items-center gap-3 py-3 hover:text-secondary"
              >
                <div>
                  <p className="font-display text-headline-sm text-on-surface">
                    {r.customerName}
                  </p>
                  <p className="text-label-caps uppercase text-on-surface-variant">
                    {r.productName} · {PICKUP_LABEL[r.pickupWindow] ?? r.pickupWindow}
                  </p>
                </div>
                <StatusBadge status={r.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
