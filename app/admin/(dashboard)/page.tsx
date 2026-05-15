import { Link } from "next-view-transitions";
import { listReservations, type ReservationStatus } from "@/lib/db/reservations";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { StatusTabs } from "@/components/admin/StatusTabs";

const VALID: ReservationStatus[] = ["PENDING", "CONFIRMED", "PICKED_UP", "CANCELLED", "NO_SHOW"];

const PICKUP_LABEL: Record<string, string> = {
  "today-evening": "Today, evening",
  tomorrow: "Tomorrow",
  "this-weekend": "This weekend",
};

export default async function AdminListPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const filter =
    status && (VALID as string[]).includes(status) ? { status: status as ReservationStatus } : {};
  const rows = await listReservations(filter);

  return (
    <>
      <h1 className="font-display text-headline-md md:text-display-lg-mobile">Reservations</h1>
      <p className="mt-2 text-body-md text-on-surface-variant">
        Showing {rows.length} {rows.length === 1 ? "reservation" : "reservations"}.
      </p>
      <div className="mt-8">
        <StatusTabs />
      </div>
      <ul className="mt-6 divide-y divide-outline-variant rounded border border-outline-variant bg-surface-container">
        {rows.length === 0 && (
          <li className="px-6 py-12 text-center font-display text-headline-sm text-on-surface-variant">
            Nothing here.
          </li>
        )}
        {rows.map((r) => (
          <li key={r.id}>
            <Link
              href={`/admin/r/${r.id}`}
              className="grid grid-cols-[1fr_auto_auto] items-center gap-4 px-6 py-4 hover:bg-surface-container-high"
            >
              <div>
                <p className="font-display text-headline-sm text-on-surface">{r.customerName}</p>
                <p className="text-label-caps uppercase text-on-surface-variant">
                  {r.productName} · {PICKUP_LABEL[r.pickupWindow] ?? r.pickupWindow}
                </p>
              </div>
              <p className="text-label-caps uppercase text-on-surface-variant">
                {r.createdAt.toLocaleDateString()}{" "}
                {r.createdAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
              <StatusBadge status={r.status} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
