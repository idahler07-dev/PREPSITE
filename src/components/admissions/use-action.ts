"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";

type Result<T> = { ok: true; data: T } | { ok: false; error: string; message?: string };

/** Run a server action, show a toast on failure (or success text), refresh the page. */
export function useAction() {
  const t = useTranslations("adm.errors");
  const router = useRouter();
  const [pending, start] = useTransition();
  function run<T>(fn: () => Promise<Result<T>>, opts: { success?: string; refresh?: boolean; onOk?: (data: T) => void } = {}) {
    start(async () => {
      const r = await fn();
      if (r.ok) {
        if (opts.success) toast.success(opts.success);
        opts.onOk?.(r.data);
        if (opts.refresh !== false) router.refresh();
      } else {
        const known = ["LIST_LIMIT", "FEEDBACK_LIMIT", "TOO_SHORT", "ALREADY_REQUESTED", "RATE_LIMITED", "UNAUTHORIZED", "VALIDATION", "TOO_LONG", "ALREADY_CLAIMED", "NOT_YOURS", "AI_LIMIT", "AI_OFF", "SCORECARD_RATE_LIMIT", "SCORECARD_ERROR", "TITLE", "NOT_FOUND", "CANNOT_CANCEL"];
        toast.error(known.includes(r.error) ? t(r.error as "VALIDATION", { n: r.message ?? "" }) : t("INTERNAL"));
      }
    });
  }
  return { pending, run };
}

export const selectClass =
  "h-10 rounded-[var(--radius-input)] border border-input bg-surface px-3 text-sm outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/30";
