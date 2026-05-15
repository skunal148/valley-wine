"use client";

import { Link } from "next-view-transitions";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/cn";

const TABS: { value: string; label: string }[] = [
  { value: "", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "PICKED_UP", label: "Picked up" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "NO_SHOW", label: "No-show" },
];

export function StatusTabs() {
  const params = useSearchParams();
  const current = params.get("status") ?? "";
  return (
    <nav
      aria-label="Status filter"
      className="flex flex-wrap gap-1 border-b border-outline-variant"
    >
      {TABS.map((t) => {
        const href = t.value ? `/admin?status=${t.value}` : "/admin";
        const active = current === t.value;
        return (
          <Link
            key={t.value}
            href={href}
            className={cn(
              "px-4 py-2 text-label-caps uppercase transition-colors duration-300",
              active
                ? "border-b-2 border-secondary text-on-surface"
                : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
