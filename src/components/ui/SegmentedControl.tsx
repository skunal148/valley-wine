"use client";

import { cn } from "@/lib/cn";

interface Option {
  value: string;
  label: string;
}

interface Props {
  options: Option[];
  value: string;
  onChange: (next: string) => void;
  ariaLabel: string;
  className?: string;
}

export function SegmentedControl({ options, value, onChange, ariaLabel, className }: Props) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={cn("flex gap-2", className)}>
      {options.map((o) => {
        const selected = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.value)}
            className={cn(
              "flex-1 px-4 py-3 rounded text-button-text uppercase border transition-colors duration-300",
              selected
                ? "border-secondary bg-surface-container-high text-on-surface"
                : "border-outline-variant text-on-surface-variant hover:border-outline hover:text-on-surface",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
