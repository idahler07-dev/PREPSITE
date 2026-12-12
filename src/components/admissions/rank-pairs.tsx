"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { allPairs, applyChoice, initialRatings, orderByRatings } from "@/lib/admissions/rank";
import { saveListOrder } from "@/server/actions/admissions";
import { useAction } from "./use-action";

/** "Which would you rather go to?" pairs; the answers reorder the list (Elo). */
export function RankPairs({ entries }: { entries: { id: string; name: string }[] }) {
  const t = useTranslations("adm.rank");
  const router = useRouter();
  const { pending, run } = useAction();
  const ids = entries.map((e) => e.id);
  const pairs = useMemo(() => allPairs(ids), [ids.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [ratings, setRatings] = useState(() => initialRatings(ids));
  const name = (id: string) => entries.find((e) => e.id === id)?.name ?? "";
  const done = i >= pairs.length;
  const save = (r = ratings) => run(() => saveListOrder(orderByRatings(r)), { success: t("saved"), onOk: () => router.push("/colleges/list") });

  if (done) {
    return (
      <div className="space-y-4">
        <ol className="list-decimal space-y-1 ps-6">
          {orderByRatings(ratings).map((id) => (
            <li key={id}>{name(id)}</li>
          ))}
        </ol>
        <Button disabled={pending} onClick={() => save()}>
          {t("save")}
        </Button>
      </div>
    );
  }
  const [x, y] = pairs[i]!;
  const choose = (w: string, l: string) => {
    setRatings((r) => applyChoice(r, w, l));
    setI(i + 1);
  };
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground" role="status">
        {t("progress", { n: i + 1, total: pairs.length })}
      </p>
      <h2 className="text-lg font-semibold tracking-tight">{t("question")}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Button size="lg" variant="outline" className="h-auto py-6 text-lg" onClick={() => choose(x, y)}>
          {name(x)}
        </Button>
        <Button size="lg" variant="outline" className="h-auto py-6 text-lg" onClick={() => choose(y, x)}>
          {name(y)}
        </Button>
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" onClick={() => setI(i + 1)}>
          {t("cantDecide")}
        </Button>
        <Button variant="link" disabled={pending} onClick={() => save()}>
          {t("stopAndSave")}
        </Button>
      </div>
    </div>
  );
}
