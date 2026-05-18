import { cn } from "@/lib/cn";

interface Props {
  label: string;
  value: number | string;
  trend?: {
    deltaPct: number | null;
    label: string;
  };
  tone?: "default" | "warn";
}

/**
 * A single dashboard metric tile: caps label, display-font number, optional
 * coloured trend chip ("▲ 12% vs yesterday" etc). When `tone="warn"` and the
 * value is non-zero the label/number tint amber so the owner can spot
 * action items at a glance.
 */
export function StatTile({ label, value, trend, tone = "default" }: Props) {
  const isWarn = tone === "warn" && Number(value) > 0;
  return (
    <div className="rounded border border-outline-variant bg-surface-container p-5">
      <p
        className={cn(
          "text-label-caps uppercase",
          isWarn ? "text-secondary" : "text-on-surface-variant",
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          "mt-2 font-display text-display-lg-mobile leading-none",
          isWarn ? "text-secondary" : "text-on-surface",
        )}
      >
        {value}
      </p>
      {trend && trend.deltaPct !== null && (
        <p
          className={cn(
            "mt-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-label-caps uppercase",
            trend.deltaPct > 0 && "bg-tertiary-container/30 text-on-tertiary-container",
            trend.deltaPct < 0 && "bg-error-container/30 text-on-error-container",
            trend.deltaPct === 0 && "bg-surface-container-high text-on-surface-variant",
          )}
        >
          <span aria-hidden>
            {trend.deltaPct > 0 ? "▲" : trend.deltaPct < 0 ? "▼" : "–"}
          </span>
          {Math.abs(trend.deltaPct)}% {trend.label}
        </p>
      )}
      {trend && trend.deltaPct === null && (
        <p className="mt-3 text-label-caps uppercase text-on-surface-variant">
          {trend.label}
        </p>
      )}
    </div>
  );
}
