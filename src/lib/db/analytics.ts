import "server-only";
import { prisma } from "@/lib/db/client";
import type { ReservationStatus } from "@/lib/db/reservations";

export interface DashboardStats {
  today: { count: number; deltaPct: number | null };
  pending: number;
  pickupToday: number;
  thisWeek: { count: number; deltaPct: number | null };
}

export interface DayCount {
  iso: string;
  label: string;
  count: number;
}

export interface PickupTodayItem {
  id: string;
  customerName: string;
  productName: string;
  pickupWindow: string;
  status: ReservationStatus;
}

/**
 * Counts reservations CREATED inside a half-open window [from, to). We use
 * createdAt instead of pickup date because the shop measures activity by
 * when interest came in, not by physical handoff.
 */
async function countCreatedBetween(from: Date, to: Date): Promise<number> {
  return prisma.reservation.count({
    where: { createdAt: { gte: from, lt: to } },
  });
}

function startOfLocalDay(d: Date): Date {
  const out = new Date(d);
  out.setHours(0, 0, 0, 0);
  return out;
}

function dayLabel(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

function deltaPct(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 100);
}

export async function getDashboardStats(now = new Date()): Promise<DashboardStats> {
  const startToday = startOfLocalDay(now);
  const startYesterday = new Date(startToday);
  startYesterday.setDate(startYesterday.getDate() - 1);
  const startThisWeek = new Date(startToday);
  startThisWeek.setDate(startThisWeek.getDate() - 6);
  const startLastWeek = new Date(startThisWeek);
  startLastWeek.setDate(startLastWeek.getDate() - 7);
  const tomorrow = new Date(startToday);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [
    todayCount,
    yesterdayCount,
    thisWeekCount,
    lastWeekCount,
    pendingCount,
    pickupTodayCount,
  ] = await Promise.all([
    countCreatedBetween(startToday, tomorrow),
    countCreatedBetween(startYesterday, startToday),
    countCreatedBetween(startThisWeek, tomorrow),
    countCreatedBetween(startLastWeek, startThisWeek),
    prisma.reservation.count({ where: { status: "PENDING" } }),
    prisma.reservation.count({
      where: {
        pickupWindow: { startsWith: "today" },
        status: { in: ["PENDING", "CONFIRMED"] },
      },
    }),
  ]);

  return {
    today: { count: todayCount, deltaPct: deltaPct(todayCount, yesterdayCount) },
    pending: pendingCount,
    pickupToday: pickupTodayCount,
    thisWeek: {
      count: thisWeekCount,
      deltaPct: deltaPct(thisWeekCount, lastWeekCount),
    },
  };
}

/**
 * Reservation volume per day for the last `days` days, oldest first. We
 * bucket in JS rather than SQL because SQLite's date functions vary
 * across providers and the rows we need to scan are small.
 */
export async function getReservationsByDay(
  days = 7,
  now = new Date(),
): Promise<DayCount[]> {
  const startOldest = startOfLocalDay(now);
  startOldest.setDate(startOldest.getDate() - (days - 1));
  const tomorrow = new Date(startOfLocalDay(now));
  tomorrow.setDate(tomorrow.getDate() + 1);

  const rows = await prisma.reservation.findMany({
    where: { createdAt: { gte: startOldest, lt: tomorrow } },
    select: { createdAt: true },
  });

  const buckets: DayCount[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(startOldest);
    d.setDate(d.getDate() + i);
    buckets.push({
      iso: d.toISOString().slice(0, 10),
      label: dayLabel(d),
      count: 0,
    });
  }
  const byIso = new Map(buckets.map((b) => [b.iso, b]));
  for (const r of rows) {
    const iso = startOfLocalDay(r.createdAt).toISOString().slice(0, 10);
    const b = byIso.get(iso);
    if (b) b.count++;
  }
  return buckets;
}

export async function getPickingUpToday(): Promise<PickupTodayItem[]> {
  const rows = await prisma.reservation.findMany({
    where: {
      pickupWindow: { startsWith: "today" },
      status: { in: ["PENDING", "CONFIRMED"] },
    },
    include: { product: { select: { name: true } } },
    orderBy: { createdAt: "asc" },
    take: 12,
  });
  return rows.map((r) => ({
    id: r.id,
    customerName: r.customerName,
    productName: r.product.name,
    pickupWindow: r.pickupWindow,
    status: r.status as ReservationStatus,
  }));
}
