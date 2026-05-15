import { cn } from "@/lib/cn";

interface Props {
  priceDollars: string;
  volumeMl?: number;
  className?: string;
}

export function PriceTag({ priceDollars, volumeMl, className }: Props) {
  return (
    <p className={cn("font-display text-headline-md text-secondary", className)}>
      {priceDollars}
      {volumeMl && (
        <span className="ml-2 align-middle text-body-md text-on-surface-variant">
          / {volumeMl}ml
        </span>
      )}
    </p>
  );
}
