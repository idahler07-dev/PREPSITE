import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A card surface. (`tilt` is accepted for older call sites and ignored: no cursor effects.) */
export function SpotlightCard({ className, tilt: _tilt, children, ...props }: ComponentProps<"div"> & { tilt?: boolean }) {
  return (
    <div className={cn("relative rounded-2xl border bg-surface transition-colors hover:border-primary/30", className)} {...props}>
      {children}
    </div>
  );
}

/** Kept for older call sites: renders its children as they are. */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex", className)}>{children}</span>;
}
