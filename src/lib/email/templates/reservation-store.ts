import { PICKUP_LABEL, type PickupWindow } from "@/lib/validation/reservation";

interface Args {
  reservationId: string;
  customerName: string;
  email: string;
  phone: string;
  productName: string;
  productSlug: string;
  pickupWindow: PickupWindow;
  notes: string | null;
  adminBaseUrl: string;
}

export function reservationStoreSubject(productName: string, customerName: string) {
  return `New reservation: ${productName} — ${customerName}`;
}

export function reservationStoreText(a: Args): string {
  return [
    `New reservation #${a.reservationId.slice(0, 8)}`,
    ``,
    `Customer: ${a.customerName}`,
    `Email: ${a.email}`,
    `Phone: ${a.phone}`,
    ``,
    `Product: ${a.productName} (/${a.productSlug})`,
    `Pickup: ${PICKUP_LABEL[a.pickupWindow]}`,
    a.notes ? `Notes: ${a.notes}` : `Notes: —`,
    ``,
    `Manage: ${a.adminBaseUrl}/admin/r/${a.reservationId}   (admin login required)`,
  ].join("\n");
}

export function reservationStoreHtml(a: Args): string {
  return `
<div style="font-family:ui-sans-serif,system-ui;max-width:560px;color:#1B1410">
  <h2 style="margin:0 0 12px;font-family:Georgia,serif">New reservation</h2>
  <table style="border-collapse:collapse;font-size:14px">
    <tr><td style="padding:4px 12px 4px 0;color:#8A7A6A">Customer</td><td style="padding:4px 0">${escape(a.customerName)}</td></tr>
    <tr><td style="padding:4px 12px 4px 0;color:#8A7A6A">Email</td><td style="padding:4px 0"><a href="mailto:${escape(a.email)}">${escape(a.email)}</a></td></tr>
    <tr><td style="padding:4px 12px 4px 0;color:#8A7A6A">Phone</td><td style="padding:4px 0">${escape(a.phone)}</td></tr>
    <tr><td style="padding:4px 12px 4px 0;color:#8A7A6A">Product</td><td style="padding:4px 0">${escape(a.productName)}</td></tr>
    <tr><td style="padding:4px 12px 4px 0;color:#8A7A6A">Pickup</td><td style="padding:4px 0">${PICKUP_LABEL[a.pickupWindow]}</td></tr>
    <tr><td style="padding:4px 12px 4px 0;color:#8A7A6A">Notes</td><td style="padding:4px 0">${a.notes ? escape(a.notes) : "—"}</td></tr>
  </table>
  <p style="margin-top:16px"><a href="${escape(a.adminBaseUrl)}/admin/r/${a.reservationId}" style="background:#D9A14B;color:#1B1410;padding:8px 16px;text-decoration:none;border-radius:2px;display:inline-block">Open in admin</a></p>
</div>`.trim();
}

function escape(s: string): string {
  return s.replace(
    /[&<>'"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]!,
  );
}
