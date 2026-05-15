import { notFound } from "next/navigation";
import Link from "next/link";
import { MotionStagger, MotionStaggerItem } from "@/components/ui/MotionStagger";
import { getReservationById } from "@/lib/db/reservations";
import { buildMetadata } from "@/lib/seo/metadata";
import store from "@/content/store.json";

export const metadata = buildMetadata({ title: "Reservation confirmed", path: "/reserve/confirm" });

const PICKUP_LABEL: Record<string, string> = {
  "today-evening": "Today, evening",
  tomorrow: "Tomorrow",
  "this-weekend": "This weekend",
};

export default async function ConfirmPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const reservation = await getReservationById(id);
  if (!reservation) notFound();

  return (
    <MotionStagger whileInView={false} stagger={0.1}>
      <MotionStaggerItem>
        <article className="mx-auto max-w-prose text-center">
          <p className="text-label-caps uppercase text-secondary">— we have it —</p>
          <h1 className="mt-3 font-display text-headline-md md:text-display-lg-mobile">
            {reservation.productName} is yours.
          </h1>
        </article>
      </MotionStaggerItem>
      <MotionStaggerItem>
        <article className="mx-auto max-w-prose text-center">
          <p className="mt-6 text-body-lg text-on-surface-variant">
            We&rsquo;ll set a {reservation.productName} aside and call you at{" "}
            <strong className="text-on-surface">{reservation.phone}</strong> to confirm.
          </p>
          <dl className="mx-auto mt-10 grid max-w-md grid-cols-[max-content_1fr] gap-x-6 gap-y-3 text-left text-body-md">
            <dt className="text-on-surface-variant">Pickup window</dt>
            <dd className="text-on-surface">
              {PICKUP_LABEL[reservation.pickupWindow] ?? reservation.pickupWindow}
            </dd>
            <dt className="text-on-surface-variant">Address</dt>
            <dd className="text-on-surface">
              {store.addressLine1}, {store.city}, {store.state} {store.zip}
            </dd>
            <dt className="text-on-surface-variant">Phone</dt>
            <dd>
              <a
                href={`tel:${store.phoneTel}`}
                className="text-secondary transition-colors duration-300 hover:text-tertiary"
              >
                {store.phone}
              </a>
            </dd>
            <dt className="text-on-surface-variant">Reservation</dt>
            <dd className="font-mono text-label-caps">{reservation.id.slice(0, 8)}</dd>
          </dl>
          <p className="mt-12">
            <Link
              href="/collections"
              className="text-label-caps uppercase text-secondary hover:text-tertiary"
            >
              Browse the rest of the collection →
            </Link>
          </p>
        </article>
      </MotionStaggerItem>
    </MotionStagger>
  );
}
