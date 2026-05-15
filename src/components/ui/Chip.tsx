import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "oak-outline" | "oak-solid" | "subtle";

const variants: Record<Variant, string> = {
  "oak-outline": "border border-secondary text-secondary",
  "oak-solid": "bg-secondary text-on-secondary",
  subtle: "border border-outline-variant text-on-surface-variant",
};

export function Chip({
  children,
  variant = "oak-outline",
  className,
}: {
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-3 py-1 text-label-caps uppercase",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
