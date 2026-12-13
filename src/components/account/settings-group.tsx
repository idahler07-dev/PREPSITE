import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Settings pattern: the group's name on the left, its fields in one panel on the right; stacked on phones. */
export function SettingsGroup({ title, description, className, children }: { title: string; description?: string; className?: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 border-t pt-8 first-of-type:border-t-0 first-of-type:pt-0 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
      <div className="space-y-1">
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className={cn("rounded-2xl border bg-surface p-5 sm:p-6", className)}>{children}</div>
    </section>
  );
}
