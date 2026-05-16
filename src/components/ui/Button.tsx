import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "ghost" | "icon";
type Size = "md" | "sm";

interface BaseProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  "aria-label"?: string;
}
type ButtonProps = BaseProps & {
  href?: never;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
};
type LinkProps = BaseProps & { href: string; onClick?: never; type?: never; disabled?: never };

const base =
  "group relative inline-flex items-center justify-center font-sans text-button-text uppercase transition-[transform,color,background-color,border-color,box-shadow] duration-300 ease-out will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:transform-none";

const sizes: Record<Size, string> = {
  md: "px-6 py-3.5",
  sm: "px-4 py-2",
};

const variants: Record<Variant, string> = {
  primary:
    "rounded bg-secondary text-on-secondary shadow-sm hover:-translate-y-0.5 hover:bg-tertiary hover:shadow-lg hover:shadow-secondary/30 active:translate-y-0 active:scale-[0.98] active:shadow-sm",
  ghost:
    "rounded border border-on-surface bg-transparent text-on-surface hover:-translate-y-0.5 hover:border-secondary hover:bg-secondary/5 hover:text-secondary hover:shadow-md hover:shadow-secondary/15 active:translate-y-0 active:scale-[0.98]",
  icon: "rounded bg-transparent p-2 text-on-surface hover:scale-110 hover:text-secondary active:scale-95",
};

export function Button(props: ButtonProps | LinkProps) {
  const { variant = "primary", size = "md", className, children } = props;
  const classes = cn(base, variants[variant], variant !== "icon" && sizes[size], className);
  if ("href" in props && props.href) {
    return (
      <Link href={props.href} className={classes} aria-label={props["aria-label"]}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type={props.type ?? "button"}
      onClick={props.onClick}
      disabled={props.disabled}
      className={classes}
      aria-label={props["aria-label"]}
    >
      {children}
    </button>
  );
}
