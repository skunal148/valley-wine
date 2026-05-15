import { cn } from "@/lib/cn";

interface Props {
  id: string;
  label: string;
  count?: number;
  checked: boolean;
  onChange?: (next: boolean) => void;
  className?: string;
}

export function FilterCheckbox({ id, label, count, checked, onChange, className }: Props) {
  return (
    <label
      htmlFor={id}
      className={cn("flex cursor-pointer items-center justify-between py-1.5", className)}
    >
      <span className="flex items-center gap-3">
        <span className="relative inline-flex h-4 w-4 items-center justify-center">
          <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange?.(e.target.checked)}
            className="peer h-4 w-4 cursor-pointer appearance-none rounded-sm border border-outline bg-transparent checked:border-secondary checked:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          />
          <svg
            aria-hidden
            className="pointer-events-none absolute h-3 w-3 text-on-secondary opacity-0 peer-checked:opacity-100"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M16.704 5.292a1 1 0 010 1.414l-7.5 7.5a1 1 0 01-1.414 0l-3.5-3.5a1 1 0 011.414-1.414L8.5 12.086l6.79-6.794a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </span>
        <span className="text-body-md text-on-surface">{label}</span>
      </span>
      {count !== undefined && (
        <span className="text-body-md text-on-surface-variant">({count})</span>
      )}
    </label>
  );
}
