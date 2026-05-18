import Link from "next/link";
import { listReservations, type ReservationStatus } from "@/lib/db/reservations";
import {
  getDashboardStats,
  getReservationsByDay,
  getPickingUpToday,
} from "@/lib/db/analytics";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { StatusTabs } from "@/components/admin/StatusTabs";
import { StatTile } from "@/components/admin/StatTile";
import { SalesChart } from "@/components/admin/SalesChart";
import { PickupTodayPanel } from "@/components/admin/PickupTodayPanel";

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
  const [rows, stats, days, pickupToday] = await Promise.all([
    listReservations(filter),
    getDashboardStats(),
    getReservationsByDay(7),
    getPickingUpToday(),
  ]);

  const today = new Date();
  const dateLine = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <>
      <header>
        <p className="text-label-caps uppercase text-secondary">Dashboard</p>
        <h1 className="mt-2 font-display text-headline-md md:text-display-lg-mobile">
          Shop overview
        </h1>
        <p className="mt-2 text-label-caps uppercase text-on-surface-variant">{dateLine}</p>
      </header>

      <section className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Today's reservations"
          value={stats.today.count}
          trend={{ deltaPct: stats.today.deltaPct, label: "vs yesterday" }}
        />
        <StatTile
          label="Pending confirmation"
          value={stats.pending}
          tone="warn"
          trend={
            stats.pending === 0
              ? { deltaPct: null, label: "All caught up" }
              : { deltaPct: null, label: "Needs action" }
          }
        />
        <StatTile
          label="Picking up today"
          value={stats.pickupToday}
          trend={
            stats.pickupToday === 0
              ? { deltaPct: null, label: "Empty counter" }
              : { deltaPct: null, label: "Set aside" }
          }
        />
        <StatTile
          label="This week"
          value={stats.thisWeek.count}
          trend={{ deltaPct: stats.thisWeek.deltaPct, label: "vs last week" }}
        />
      </section>

      <section className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr]">
        <SalesChart data={days} />
        <PickupTodayPanel items={pickupToday} />
      </section>

      <section className="mt-12">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-headline-md text-on-surface">Reservations</h2>
          <p className="text-label-caps uppercase text-on-surface-variant">
            {rows.length} {rows.length === 1 ? "result" : "results"}
          </p>
        </div>
        <div className="mt-6">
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
      </section>
    </>
  );
}
