import "server-only";
import store from "@/content/store.json";
import { getResend, emailConfigured } from "./client";
import {
  reservationCustomerHtml,
  reservationCustomerSubject,
  reservationCustomerText,
} from "./templates/reservation-customer";
import {
  reservationStoreHtml,
  reservationStoreSubject,
  reservationStoreText,
} from "./templates/reservation-store";
import type { ReservationView } from "@/lib/db/reservations";
import type { PickupWindow } from "@/lib/validation/reservation";

interface Outcome {
  attempted: boolean;
  customer: { sent: boolean; error: string | null };
  storeInbox: { sent: boolean; error: string | null };
}

export async function sendReservationEmails(reservation: ReservationView): Promise<Outcome> {
  if (!emailConfigured()) {
    return {
      attempted: false,
      customer: { sent: false, error: null },
      storeInbox: { sent: false, error: null },
    };
  }
  const resend = getResend()!;
  const from = process.env.RESEND_FROM_EMAIL!;
  const storeInbox = process.env.STORE_INBOX_EMAIL;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://valleywineandspirits.com";

  const customerArgs = {
    customerName: reservation.customerName,
    productName: reservation.productName,
    pickupWindow: reservation.pickupWindow as PickupWindow,
    storePhone: store.phone,
  };
  const customer = await resend.emails
    .send({
      from,
      to: reservation.email,
      subject: reservationCustomerSubject(reservation.productName),
      text: reservationCustomerText(customerArgs),
      html: reservationCustomerHtml(customerArgs),
    })
    .then(() => ({ sent: true, error: null as string | null }))
    .catch((e: unknown) => ({ sent: false, error: String(e) }));

  let storeInboxResult: { sent: boolean; error: string | null } = {
    sent: false,
    error: storeInbox ? null : "STORE_INBOX_EMAIL not set",
  };
  if (storeInbox) {
    const storeArgs = {
      reservationId: reservation.id,
      customerName: reservation.customerName,
      email: reservation.email,
      phone: reservation.phone,
      productName: reservation.productName,
      productSlug: reservation.productSlug,
      pickupWindow: reservation.pickupWindow as PickupWindow,
      notes: reservation.notes,
      adminBaseUrl: siteUrl,
    };
    storeInboxResult = await resend.emails
      .send({
        from,
        to: storeInbox,
        subject: reservationStoreSubject(reservation.productName, reservation.customerName),
        text: reservationStoreText(storeArgs),
        html: reservationStoreHtml(storeArgs),
      })
      .then(() => ({ sent: true, error: null as string | null }))
      .catch((e: unknown) => ({ sent: false, error: String(e) }));
  }

  return {
    attempted: true,
    customer,
    storeInbox: storeInboxResult,
  };
}

import { confirmedHtml, confirmedSubject, confirmedText } from "./templates/reservation-confirmed";

export async function sendConfirmationEmail(reservation: ReservationView): Promise<void> {
  if (!emailConfigured()) return;
  const resend = getResend()!;
  const from = process.env.RESEND_FROM_EMAIL!;
  const args = {
    customerName: reservation.customerName,
    productName: reservation.productName,
    pickupWindow: reservation.pickupWindow as PickupWindow,
    storePhone: store.phone,
  };
  await resend.emails
    .send({
      from,
      to: reservation.email,
      subject: confirmedSubject(reservation.productName),
      text: confirmedText(args),
      html: confirmedHtml(args),
    })
    .catch((e) => {
      console.error(`[admin] confirm-email failed for ${reservation.id}`, e);
    });
}
