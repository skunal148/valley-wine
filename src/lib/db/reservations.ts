import "server-only";
import { prisma } from "@/lib/db/client";
import type { ReservationInputType } from "@/lib/validation/reservation";

export interface ReservationView {
  id: string;
  productSlug: string;
  productName: string;
  customerName: string;
  email: string;
  phone: string;
  pickupWindow: string;
  notes: string | null;
  staffNotes: string | null;
  status: "PENDING" | "CONFIRMED" | "PICKED_UP" | "CANCELLED" | "NO_SHOW";
  createdAt: Date;
}

export type ReservationStatus = ReservationView["status"];

/**
 * Creates a reservation. Idempotent on (email, productSlug) within 5 minutes —
 * a re-submission returns the existing row rather than creating a duplicate.
 */
export async function createReservation(
  input: ReservationInputType,
): Promise<{ reservation: ReservationView; deduped: boolean }> {
  const product = await prisma.product.findUnique({
    where: { slug: input.productSlug },
    select: { id: true, name: true, slug: true, available: true },
  });
  if (!product || !product.available) {
    throw new Error("Product not available");
  }

  const fiveMinAgo = new Date(Date.now() - 5 * 60_000);
  const existing = await prisma.reservation.findFirst({
    where: {
      productId: product.id,
      email: input.email.toLowerCase(),
      createdAt: { gte: fiveMinAgo },
    },
    include: { product: { select: { slug: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
  if (existing) return { reservation: toView(existing), deduped: true };

  const created = await prisma.reservation.create({
    data: {
      productId: product.id,
      customerName: input.customerName.trim(),
      email: input.email.toLowerCase(),
      phone: input.phone.trim(),
      pickupWindow: input.pickupWindow,
      notes: input.notes?.trim() || null,
    },
    include: { product: { select: { slug: true, name: true } } },
  });
  return { reservation: toView(created), deduped: false };
}

export async function getReservationById(id: string): Promise<ReservationView | null> {
  const row = await prisma.reservation.findUnique({
    where: { id },
    include: { product: { select: { slug: true, name: true } } },
  });
  return row ? toView(row) : null;
}

interface ListFilter {
  status?: ReservationStatus;
  pickupWindow?: string;
  limit?: number;
}

export async function listReservations(filter: ListFilter = {}): Promise<ReservationView[]> {
  const rows = await prisma.reservation.findMany({
    where: {
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.pickupWindow ? { pickupWindow: filter.pickupWindow } : {}),
    },
    include: { product: { select: { slug: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: filter.limit ?? 200,
  });
  return rows.map(toView);
}

interface StatusUpdate {
  id: string;
  status: ReservationStatus;
  staffEmail: string;
}

export async function updateReservationStatus(u: StatusUpdate): Promise<ReservationView | null> {
  const now = new Date();
  const set: {
    status: ReservationStatus;
    confirmedAt?: Date;
    pickedUpAt?: Date;
  } = { status: u.status };
  if (u.status === "CONFIRMED") set.confirmedAt = now;
  if (u.status === "PICKED_UP") set.pickedUpAt = now;
  let row;
  try {
    row = await prisma.reservation.update({
      where: { id: u.id },
      data: set,
      include: { product: { select: { slug: true, name: true } } },
    });
  } catch {
    return null;
  }
  if (!row) return null;
  console.log(`[admin] reservation ${u.id} status: ${u.status} by ${u.staffEmail}`);
  return toView(row);
}

interface StaffNoteUpdate {
  id: string;
  note: string | null;
  staffEmail: string;
}

export async function setStaffNote(u: StaffNoteUpdate): Promise<ReservationView | null> {
  const trimmed = u.note?.trim() || null;
  let row;
  try {
    row = await prisma.reservation.update({
      where: { id: u.id },
      data: { staffNotes: trimmed },
      include: { product: { select: { slug: true, name: true } } },
    });
  } catch {
    return null;
  }
  if (!row) return null;
  console.log(`[admin] reservation ${u.id} note updated by ${u.staffEmail}`);
  return toView(row);
}

function toView(row: {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  pickupWindow: string;
  notes: string | null;
  staffNotes: string | null;
  status: string;
  createdAt: Date;
  product: { slug: string; name: string };
}): ReservationView {
  return {
    id: row.id,
    productSlug: row.product.slug,
    productName: row.product.name,
    customerName: row.customerName,
    email: row.email,
    phone: row.phone,
    pickupWindow: row.pickupWindow,
    notes: row.notes,
    staffNotes: row.staffNotes,
    status: row.status as ReservationView["status"],
    createdAt: row.createdAt,
  };
}
