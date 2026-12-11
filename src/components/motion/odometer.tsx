import { cn } from "@/lib/utils";

/** A number in tabular figures, so the width stays steady as it changes. */
export function Odometer({ value, className, format }: { value: number; className?: string; format?: (n: number) => string }) {
  const text = format ? format(value) : String(Math.round(value));
  return (
    <span className={cn("inline-flex tabular-nums", className)} data-numeric>
      {text}
    </span>
  );
}
