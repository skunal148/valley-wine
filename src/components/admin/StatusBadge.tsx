import { cn } from "@/lib/cn";

const STYLES: Record<string, string> = {
  PENDING: "bg-tertiary-container text-on-tertiary-container",
  CONFIRMED: "bg-secondary-container text-on-secondary-container",
  PICKED_UP: "bg-surface-container-highest text-on-surface",
  CANCELLED: "bg-error-container text-on-error-container",
  NO_SHOW: "bg-surface-container-low text-on-surface-variant",
};

const LABELS: Record<string, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PICKED_UP: "Picked up",
  CANCELLED: "Cancelled",
  NO_SHOW: "No-show",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-3 py-0.5 text-label-caps uppercase",
        STYLES[status] ?? "bg-surface-container-high text-on-surface",
        className,
      )}
    >
      {LABELS[status] ?? status}
    </span>
  );
}
