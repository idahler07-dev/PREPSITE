import type { ReactNode } from "react";
import { Cal, type CalMood } from "@/components/brand/cal";
import { cn } from "@/lib/utils";

const MOODS: Record<string, CalMood> = { cheer: "happy", confused: "oops", point: "calm", think: "thinking" };

/** Never a blank screen: Cal, one sentence and one action. */
export function EmptyState({ pose, title, body, action, className }: { pose?: string; title?: ReactNode; body: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-dashed bg-surface px-6 py-10 text-center lg:py-12", className)}>
      <div className="mx-auto flex max-w-sm flex-col items-center gap-3">
        {pose && <Cal mood={MOODS[pose] ?? "calm"} className="mb-1 size-14" />}
        {title && <h2 className="text-h3 font-bold">{title}</h2>}
        <p className="text-muted-foreground">{body}</p>
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}
