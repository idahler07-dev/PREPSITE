"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { APPLICATION_STATUSES } from "@/lib/admissions/tracker";
import { pasteCollegeList, removeCollege, saveListOrder, updateListEntry } from "@/server/actions/admissions";
import { selectClass, useAction } from "./use-action";

export interface ListRow {
  id: string;
  collegeId: string;
  slug: string;
  name: string;
  fit: "REACH" | "MATCH" | "SAFETY" | null;
  computedFit: "REACH" | "MATCH" | "SAFETY" | null;
  fitOverride: "REACH" | "MATCH" | "SAFETY" | null;
  status: (typeof APPLICATION_STATUSES)[number];
  round: string | null;
  rounds: string[];
  rating: number | null;
  notes: string | null;
  aidOffered: number | null;
  netCost: number | null;
  stepsDone: number;
  stepsTotal: number;
}

/** The college list: one row per college with status, round, fit, rating, notes and order. */
export function ListEditor({ rows }: { rows: ListRow[] }) {
  const t = useTranslations("adm.list");
  const a = useTranslations("adm");
  const { pending, run } = useAction();
  const ids = rows.map((r) => r.id);

  const move = (i: number, by: number) => {
    const next = [...ids];
    const [x] = next.splice(i, 1);
    next.splice(i + by, 0, x!);
    run(() => saveListOrder(next));
  };
  const patch = (id: string, p: Record<string, unknown>) => run(() => updateListEntry(id, p));

  return (
    <ol className="space-y-4">
      {rows.map((r, i) => (
        <li key={r.id} className="rounded-2xl border bg-surface p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">
              <span className="me-2 text-muted-foreground tabular-nums">{i + 1}.</span>
              <Link href={`/colleges/${r.slug}`} className="hover:underline">
                {r.name}
              </Link>
            </h2>
            <div className="flex items-center gap-1">
              <Link href={`/applications/${r.slug}`} className="me-2 text-sm font-semibold text-primary hover:underline">
                {t("steps", { done: r.stepsDone, total: r.stepsTotal })}
              </Link>
              <Button size="icon" variant="ghost" aria-label={t("up", { name: r.name })} disabled={pending || i === 0} onClick={() => move(i, -1)}>
                <ArrowUp aria-hidden />
              </Button>
              <Button size="icon" variant="ghost" aria-label={t("down", { name: r.name })} disabled={pending || i === rows.length - 1} onClick={() => move(i, 1)}>
                <ArrowDown aria-hidden />
              </Button>
              <Button size="icon" variant="ghost" aria-label={t("remove", { name: r.name })} disabled={pending} onClick={() => run(() => removeCollege(r.collegeId))}>
                <Trash2 aria-hidden />
              </Button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="grid gap-1.5">
              <Label htmlFor={`fit-${r.id}`}>{t("fit")}</Label>
              <select id={`fit-${r.id}`} className={selectClass} defaultValue={r.fitOverride ?? ""} onChange={(e) => patch(r.id, { fitOverride: e.target.value || null })}>
                <option value="">{t("fitAuto", { fit: r.computedFit ? a(`fit.${r.computedFit}`) : a("fit.unknown") })}</option>
                {(["REACH", "MATCH", "SAFETY"] as const).map((f) => (
                  <option key={f} value={f}>
                    {a(`fit.${f}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`status-${r.id}`}>{t("status")}</Label>
              <select id={`status-${r.id}`} className={selectClass} defaultValue={r.status} onChange={(e) => patch(r.id, { status: e.target.value })}>
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {a(`status.${s}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`round-${r.id}`}>{t("round")}</Label>
              <select id={`round-${r.id}`} className={selectClass} defaultValue={r.round ?? ""} onChange={(e) => patch(r.id, { round: e.target.value || null })}>
                <option value="">{t("noRound")}</option>
                {r.rounds.map((k) => (
                  <option key={k} value={k}>
                    {a(`rounds.${k}` as "rounds.REGULAR")}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`rating-${r.id}`}>{t("rating")}</Label>
              <select id={`rating-${r.id}`} className={selectClass} defaultValue={r.rating ?? ""} onChange={(e) => patch(r.id, { rating: e.target.value ? Number(e.target.value) : null })}>
                <option value="">{t("noRating")}</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {t("stars", { n })}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor={`notes-${r.id}`}>{a("common.notes")}</Label>
              <Textarea
                id={`notes-${r.id}`}
                defaultValue={r.notes ?? ""}
                maxLength={4000}
                rows={2}
                onBlur={(e) => e.target.value !== (r.notes ?? "") && patch(r.id, { notes: e.target.value || null })}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`aid-${r.id}`}>{t("aidOffered")}</Label>
              <Input
                id={`aid-${r.id}`}
                type="number"
                min={0}
                defaultValue={r.aidOffered ?? ""}
                onBlur={(e) => patch(r.id, { aidOffered: e.target.value ? Math.round(Number(e.target.value)) : null })}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`net-${r.id}`}>{t("netCost")}</Label>
              <Input
                id={`net-${r.id}`}
                type="number"
                min={0}
                defaultValue={r.netCost ?? ""}
                onBlur={(e) => patch(r.id, { netCost: e.target.value ? Math.round(Number(e.target.value)) : null })}
              />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Paste a list of college names, one per line. */
export function PasteList() {
  const t = useTranslations("adm.list.paste");
  const { pending, run } = useAction();
  const [text, setText] = useState("");
  const [result, setResult] = useState<{ added: string[]; notFound: string[]; limitHit: boolean } | null>(null);
  return (
    <form
      className="space-y-3 rounded-2xl border bg-surface p-5"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => pasteCollegeList(text), { onOk: (r) => (setResult(r), setText("")) });
      }}
    >
      <Label htmlFor="paste">{t("label")}</Label>
      <Textarea id="paste" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("placeholder")} maxLength={5000} />
      <Button type="submit" variant="secondary" disabled={pending || !text.trim()}>
        {t("submit")}
      </Button>
      {result && (
        <div role="status" className="space-y-1 text-sm">
          <p>{t("added", { n: result.added.length })}</p>
          {result.notFound.length > 0 && <p>{t("notFound", { names: result.notFound.join(", ") })}</p>}
          {result.limitHit && <p>{t("limitHit")}</p>}
        </div>
      )}
    </form>
  );
}
