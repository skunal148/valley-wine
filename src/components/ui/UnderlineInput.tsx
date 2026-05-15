import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const underlineInputClass = cn(
  "w-full appearance-none bg-transparent text-body-md text-on-surface placeholder:text-on-surface-variant/50",
  "border-0 border-b border-outline-variant px-0 py-2",
  "focus:border-b-2 focus:border-secondary focus:outline-none focus:ring-0",
  "transition-colors duration-300",
);

export const UnderlineInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function UnderlineInput({ className, ...rest }, ref) {
    return <input ref={ref} className={cn(underlineInputClass, className)} {...rest} />;
  },
);
