"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { startDiagnostic } from "@/server/actions/practice";
import { openTest } from "@/lib/open-test";

export function DiagnosticStart({ label }: { label: string }) {
  const t = useTranslations("practice");
  const tb = useTranslations("billing");
  const c = useTranslations("common");
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      size="lg"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await startDiagnostic();
          if (res.ok) openTest(res.id);
          else if (res.error === "DAILY_LIMIT")
            toast.error(tb("limits.daily", { left: Number(res.message) || 0 }), { action: { label: tb("limits.upgrade"), onClick: () => router.push("/pricing") } });
          else toast.error(res.error === "NO_QUESTIONS" ? t("noQuestions") : c("unknownError"));
        })
      }
    >
      {label}
    </Button>
  );
}
