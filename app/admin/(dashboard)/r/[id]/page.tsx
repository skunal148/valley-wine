import { notFound } from "next/navigation";
import Link from "next/link";
import { getReservationById } from "@/lib/db/reservations";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { StatusControls } from "@/components/admin/StatusControls";
import { StaffNotesForm } from "@/components/admin/StaffNotesForm";

const PICKUP_LABEL: Record<string, string> = {
  "today-evening": "Today, evening",
  tomorrow: "Tomorrow",
  "this-weekend": "This weekend",
};

export default async function AdminReservationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const r = await getReservationById(id);
  if (!r) notFound();

  return (
    <>
      <Link
        href="/admin"
        className="text-label-caps uppercase text-on-surface-variant transition-colors duration-300 hover:text-secondary"
      >
        ← All reservations
      </Link>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-headline-md md:text-display-lg-mobile">
            {r.customerName}
          </h1>
          <p className="mt-2 text-label-caps uppercase text-on-surface-variant">
            #{r.id.slice(0, 8)} · {r.createdAt.toLocaleString()}
          </p>
        </div>
        <StatusBadge status={r.status} />
      </div>

      <section className="mt-12 grid gap-8 md:grid-cols-2">
        <div className="rounded border border-outline-variant bg-surface-container p-6">
          <h2 className="font-display text-headline-sm">Reservation</h2>
          <dl className="mt-4 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-2 text-body-md">
            <dt className="text-on-surface-variant">Bottle</dt>
            <dd>
              <Link
                href={`/c/${r.productSlug}`}
                className="text-secondary transition-colors duration-300 hover:text-tertiary"
              >
                {r.productName}
              </Link>
            </dd>
            <dt className="text-on-surface-variant">Pickup</dt>
            <dd className="text-on-surface">
              {PICKUP_LABEL[r.pickupWindow] ?? r.pickupWindow}
            </dd>
            <dt className="text-on-surface-variant">Email</dt>
            <dd>
              <a
                href={`mailto:${r.email}`}
                className="text-secondary transition-colors duration-300 hover:text-tertiary"
              >
                {r.email}
              </a>
            </dd>
            <dt className="text-on-surface-variant">Phone</dt>
            <dd>
              <a
                href={`tel:${r.phone.replace(/[^+\d]/g, "")}`}
                className="text-secondary transition-colors duration-300 hover:text-tertiary"
              >
                {r.phone}
              </a>
            </dd>
            {r.notes && (
              <>
                <dt className="text-on-surface-variant">Customer note</dt>
                <dd className="text-on-surface">{r.notes}</dd>
              </>
            )}
          </dl>
        </div>
        <div className="rounded border border-outline-variant bg-surface-container p-6">
          <h2 className="font-display text-headline-sm">Move status</h2>
          <p className="mt-2 text-body-md text-on-surface-variant">
            Each action logs to the server and timestamps the row.
          </p>
          <div className="mt-6">
            <StatusControls id={r.id} currentStatus={r.status} />
          </div>
        </div>
      </section>

      <section className="mt-8 rounded border border-outline-variant bg-surface-container p-6">
        <h2 className="font-display text-headline-sm">Staff notes</h2>
        <p className="mt-2 text-body-md text-on-surface-variant">Only visible to admins.</p>
        <div className="mt-6">
          <StaffNotesForm id={r.id} current={r.staffNotes} />
        </div>
      </section>
    </>
  );
}
