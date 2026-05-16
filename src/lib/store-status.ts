export interface ScheduleEntry {
  days: string;
  open: string;
  close: string;
}

const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const DAY_FULL: Record<string, string> = {
  Sun: "Sunday",
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
};

/**
 * Expand a label like "Mon – Tue", "Wed – Sat", or "Sunday" into the set of
 * weekday indices (0 = Sun .. 6 = Sat) it covers. Accepts en-dash, em-dash,
 * or hyphen as the range separator.
 */
function parseDayRange(range: string): number[] {
  const cleaned = range.replace(/[–—]/g, "-").trim();
  if (cleaned.includes("-")) {
    const [startRaw, endRaw] = cleaned.split("-").map((s) => s.trim().slice(0, 3));
    const startIdx = DAY_SHORT.indexOf(startRaw as (typeof DAY_SHORT)[number]);
    const endIdx = DAY_SHORT.indexOf(endRaw as (typeof DAY_SHORT)[number]);
    if (startIdx >= 0 && endIdx >= 0) {
      const out: number[] = [];
      let i = startIdx;
      // Walk forward through the week, wrapping at Sat -> Sun, until end.
      for (let n = 0; n < 7; n++) {
        out.push(i);
        if (i === endIdx) break;
        i = (i + 1) % 7;
      }
      return out;
    }
  }
  const direct = DAY_SHORT.indexOf(cleaned.slice(0, 3) as (typeof DAY_SHORT)[number]);
  return direct >= 0 ? [direct] : [];
}

/** "8:00 AM" -> 480, "9:00 PM" -> 1260. */
function parseTime(time: string): number {
  const m = time.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return 0;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const ampm = m[3].toUpperCase();
  if (ampm === "PM" && h < 12) h += 12;
  if (ampm === "AM" && h === 12) h = 0;
  return h * 60 + min;
}

export interface StoreStatus {
  isOpen: boolean;
  /** When isOpen: store closes at this clock-time string. */
  closesAt?: string;
  /** When closed: next opening, expressed relatively. */
  opensAt?: { day: string; time: string };
}

/**
 * Compute whether the store is open right now (in the store's local time)
 * and either the closing time or the next opening. Uses `Intl.DateTimeFormat`
 * with the given IANA `timeZone` so the result is correct regardless of
 * where the visitor is.
 */
export function computeStoreStatus(
  schedule: ScheduleEntry[],
  timeZone: string,
  now: Date = new Date(),
): StoreStatus {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "numeric",
    hour12: false,
    weekday: "short",
  });
  const parts = fmt.formatToParts(now);
  const weekdayShort = parts.find((p) => p.type === "weekday")?.value ?? "";
  const hour = parseInt(parts.find((p) => p.type === "hour")?.value ?? "0", 10);
  const minute = parseInt(parts.find((p) => p.type === "minute")?.value ?? "0", 10);
  const todayIdx = DAY_SHORT.indexOf(weekdayShort as (typeof DAY_SHORT)[number]);
  // "24:00" can occur from some Intl outputs — normalize to 0.
  const nowMin = (hour % 24) * 60 + minute;

  const dayMap = new Map<number, ScheduleEntry>();
  for (const entry of schedule) {
    for (const d of parseDayRange(entry.days)) dayMap.set(d, entry);
  }

  const todayEntry = dayMap.get(todayIdx);
  if (todayEntry) {
    const openMin = parseTime(todayEntry.open);
    const closeMin = parseTime(todayEntry.close);
    if (nowMin >= openMin && nowMin < closeMin) {
      return { isOpen: true, closesAt: todayEntry.close };
    }
    if (nowMin < openMin) {
      return { isOpen: false, opensAt: { day: "today", time: todayEntry.open } };
    }
  }

  for (let offset = 1; offset <= 7; offset++) {
    const nextIdx = (todayIdx + offset) % 7;
    const nextEntry = dayMap.get(nextIdx);
    if (nextEntry) {
      const dayLabel = offset === 1 ? "tomorrow" : DAY_FULL[DAY_SHORT[nextIdx]];
      return { isOpen: false, opensAt: { day: dayLabel, time: nextEntry.open } };
    }
  }
  return { isOpen: false };
}
