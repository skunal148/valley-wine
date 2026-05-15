import { Link } from "next-view-transitions";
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
  "inline-flex items-center justify-center font-sans text-button-text uppercase transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-40";

const sizes: Record<Size, string> = {
  md: "px-6 py-3.5",
  sm: "px-4 py-2",
};

const variants: Record<Variant, string> = {
  primary: "bg-secondary text-on-secondary hover:bg-tertiary rounded",
  ghost:
    "bg-transparent text-on-surface border border-on-surface hover:border-secondary hover:text-secondary rounded",
  icon: "bg-transparent text-on-surface hover:text-secondary p-2 rounded",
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
