import { PICKUP_LABEL, type PickupWindow } from "@/lib/validation/reservation";

interface Args {
  customerName: string;
  productName: string;
  pickupWindow: PickupWindow;
  storePhone: string;
}

export function confirmedSubject(productName: string) {
  return `Confirmed: ${productName} is ready when you are`;
}

export function confirmedText(a: Args): string {
  return [
    `Hi ${a.customerName},`,
    ``,
    `Your ${a.productName} is set aside and confirmed for ${PICKUP_LABEL[a.pickupWindow]}.`,
    ``,
    `Come by when it works — 380 N Main St, Naugatuck.`,
    `Questions: ${a.storePhone}.`,
    ``,
    `— Valley Wine & Spirits`,
  ].join("\n");
}

export function confirmedHtml(a: Args): string {
  return `
<div style="font-family:Georgia,serif;max-width:520px;color:#1B1410">
  <p>Hi ${escape(a.customerName)},</p>
  <p>Your <strong>${escape(a.productName)}</strong> is set aside and confirmed for <strong>${PICKUP_LABEL[a.pickupWindow]}</strong>.</p>
  <p>Come by when it works — 380 N Main St, Naugatuck.<br>
  Questions: <a href="tel:${a.storePhone.replace(/[^+\d]/g, "")}">${escape(a.storePhone)}</a>.</p>
  <p style="color:#8A7A6A">— Valley Wine &amp; Spirits</p>
</div>`.trim();
}

function escape(s: string): string {
  return s.replace(
    /[&<>'"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]!,
  );
}
