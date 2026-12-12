"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { addCollege, skipDiscover } from "@/server/actions/admissions";
import { useAction } from "./use-action";

export function DiscoverButtons({ collegeId }: { collegeId: string }) {
  const t = useTranslations("adm.discover");
  const { pending, run } = useAction();
  return (
    <div className="flex gap-3">
      <Button variant="outline" size="lg" disabled={pending} onClick={() => run(() => skipDiscover(collegeId))}>
        {t("skip")}
      </Button>
      <Button size="lg" disabled={pending} onClick={() => run(() => addCollege(collegeId))}>
        {t("add")}
      </Button>
    </div>
  );
}
