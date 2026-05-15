import { cn } from "@/lib/cn";

interface Props {
  eyebrow?: string;
  headline: string;
  subhead?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({ eyebrow, headline, subhead, align = "left", className }: Props) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      {eyebrow && <p className="text-label-caps uppercase text-secondary">{eyebrow}</p>}
      <h2 className="mt-3 font-display text-headline-md md:text-headline-md">{headline}</h2>
      {subhead && <p className="mt-4 text-body-md text-on-surface-variant">{subhead}</p>}
    </div>
  );
}
