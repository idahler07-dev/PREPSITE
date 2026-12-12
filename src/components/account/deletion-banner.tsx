"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { undoDeleteAccount } from "@/server/actions/profile";

/** Shown while an account is waiting to be deleted (7-day undo window). */
export function DeletionBanner({ date }: { date: string }) {
  const t = useTranslations("adm.deletion");
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div role="status" className="flex flex-wrap items-center justify-center gap-3 border-b bg-warning-soft px-4 py-2 text-sm">
      <span>{t("banner", { date })}</span>
      <Button
        size="sm"
        disabled={pending}
        onClick={() =>
          start(async () => {
            await undoDeleteAccount();
            toast.success(t("undone"));
            router.refresh();
          })
        }
      >
        {t("undo")}
      </Button>
    </div>
  );
}
