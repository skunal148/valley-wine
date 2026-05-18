import type { DayCount } from "@/lib/db/analytics";

interface Props {
  data: DayCount[];
  title?: string;
}

/**
 * Inline SVG bar chart for the last N days of reservation volume. No chart
 * lib — the data is at most a week, the visual is intentionally minimal,
 * and an SVG renders identically on the server. Bars scale to the max
 * value in the window so a quiet week still shows shape; an all-zero
 * window degrades to flat ticks at the baseline.
 */
export function SalesChart({ data, title = "Last 7 days" }: Props) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const barWidth = 36;
  const gap = 14;
  const chartHeight = 140;
  const labelHeight = 28;
  const width = data.length * (barWidth + gap) - gap;
  const height = chartHeight + labelHeight;

  return (
    <section className="rounded border border-outline-variant bg-surface-container p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-headline-sm text-on-surface">Reservations</h2>
        <p className="text-label-caps uppercase text-on-surface-variant">{title}</p>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-6 h-44 w-full"
        role="img"
        aria-label="Reservations per day for the last week"
      >
        {data.map((d, i) => {
          const x = i * (barWidth + gap);
          const h = Math.max(4, (d.count / max) * chartHeight);
          const y = chartHeight - h;
          return (
            <g key={d.iso}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={h}
                rx={2}
                fill="var(--secondary)"
                fillOpacity={d.count === 0 ? 0.15 : 1}
              >
                <title>
                  {d.label}: {d.count} {d.count === 1 ? "reservation" : "reservations"}
                </title>
              </rect>
              {d.count > 0 && (
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  fill="var(--on-surface)"
                  fontSize="13"
                  fontFamily="var(--font-display)"
                >
                  {d.count}
                </text>
              )}
              <text
                x={x + barWidth / 2}
                y={chartHeight + 18}
                textAnchor="middle"
                fill="var(--on-surface-variant)"
                fontSize="11"
                letterSpacing="0.18em"
              >
                {d.label.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
