"use client";

import { ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStartDrill } from "./use-start-drill";

/** One click starts a 10-question drill on a domain or a skill (practice page rows). */
export function PracticeButton({
  domain,
  skill,
  label,
  srLabel,
  variant = "outline",
  className,
}: {
  domain?: string;
  skill?: string;
  label: string;
  /** Full name for screen readers, e.g. "Practice Inferences". */
  srLabel: string;
  variant?: "default" | "outline";
  className?: string;
}) {
  const { launch, pending } = useStartDrill();
  return (
    <Button
      variant={variant}
      size={variant === "default" ? "lg" : "sm"}
      className={className}
      disabled={pending}
      aria-label={srLabel}
      onClick={() => launch({ ...(skill ? { skills: [skill] } : { domains: domain ? [domain] : [] }), count: 10, feedback: "IMMEDIATE", unseenFirst: true })}
    >
      {label}
      {pending ? <Loader2 className="animate-spin" aria-hidden /> : <ChevronRight aria-hidden />}
    </Button>
  );
}
