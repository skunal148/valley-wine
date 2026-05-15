import { cn } from "@/lib/cn";

interface Props {
  current: 1 | 2 | 3;
}

const STEPS = [
  { n: 1, label: "Contact" },
  { n: 2, label: "Pickup" },
  { n: 3, label: "Review" },
];

export function ReserveStepper({ current }: Props) {
  return (
    <ol className="flex items-center justify-center gap-4" aria-label="Reservation progress">
      {STEPS.map((s, i) => {
        const done = s.n < current;
        const active = s.n === current;
        return (
          <li key={s.n} className="flex items-center gap-4">
            <span
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full border text-label-caps",
                done && "border-secondary bg-secondary text-on-secondary",
                active && "border-secondary text-secondary",
                !done && !active && "border-outline-variant text-on-surface-variant",
              )}
            >
              {s.n}
            </span>
            <span
              className={cn(
                "text-label-caps uppercase",
                active ? "text-on-surface" : "text-on-surface-variant",
              )}
            >
              {s.label}
            </span>
            {i < STEPS.length - 1 && (
              <span aria-hidden className="hidden h-px w-12 bg-outline-variant md:block" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
