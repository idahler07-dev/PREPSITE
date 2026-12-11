import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Never a blank screen: one sentence and one action. */
export function EmptyState({ title, body, action, className }: { pose?: string; title?: ReactNode; body: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[20px] border border-dashed bg-surface px-6 py-12 text-center", className)}>
      <div className="mx-auto flex max-w-sm flex-col items-center gap-3">
        {title && <h2 className="text-h3 font-bold">{title}</h2>}
        <p className="text-muted-foreground">{body}</p>
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}
