import { PICKUP_LABEL, type PickupWindow } from "@/lib/validation/reservation";

interface Args {
  customerName: string;
  productName: string;
  pickupWindow: PickupWindow;
  storePhone: string;
}

export function reservationCustomerSubject(productName: string) {
  return `We're holding a ${productName} for you — Valley Wine & Spirits`;
}

export function reservationCustomerText(a: Args): string {
  return [
    `Hi ${a.customerName},`,
    ``,
    `Thanks for the reservation. We have a ${a.productName} set aside for you.`,
    ``,
    `Pickup window: ${PICKUP_LABEL[a.pickupWindow]}`,
    ``,
    `We'll call you to confirm. If you need to reach us first: ${a.storePhone}.`,
    ``,
    `— Valley Wine & Spirits, 380 N Main St, Naugatuck, CT`,
  ].join("\n");
}

export function reservationCustomerHtml(a: Args): string {
  return `
<div style="font-family:Georgia,serif;max-width:560px;color:#1B1410">
  <p>Hi ${escape(a.customerName)},</p>
  <p>Thanks for the reservation. We have a <strong>${escape(a.productName)}</strong> set aside for you.</p>
  <p><strong>Pickup window:</strong> ${PICKUP_LABEL[a.pickupWindow]}</p>
  <p>We'll call you to confirm. If you need to reach us first: <a href="tel:${a.storePhone.replace(/[^+\d]/g, "")}">${escape(a.storePhone)}</a>.</p>
  <p style="color:#8A7A6A">— Valley Wine &amp; Spirits, 380 N Main St, Naugatuck, CT</p>
</div>`.trim();
}

function escape(s: string): string {
  return s.replace(
    /[&<>'"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]!,
  );
}
