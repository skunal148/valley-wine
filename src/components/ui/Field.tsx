import type { ReactNode } from "react";

interface Props {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}

export function Field({ label, htmlFor, error, hint, required, children }: Props) {
  return (
    <div className="block">
      <label
        htmlFor={htmlFor}
        className="mb-2 block text-label-caps uppercase text-on-surface-variant"
      >
        {label}
        {required && (
          <span aria-hidden className="ml-0.5 text-secondary">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p className="text-on-surface-variant/70 mt-1 text-label-caps uppercase">{hint}</p>
      )}
      {error && (
        <p
          role="alert"
          className="mt-1 text-label-caps uppercase text-error"
          data-testid={`field-error-${htmlFor}`}
        >
          {error}
        </p>
      )}
    </div>
  );
}
