"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { toast } from "sonner";
import { useCloseDialog } from "@/components/layout/add-dialog";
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

const FIT_VARIANT = { REACH: "warning", MATCH: "soft", SAFETY: "success" } as const;

/** The college list as a table; each row opens a side panel with everything you can change. */
export function ListEditor({ rows }: { rows: ListRow[] }) {
  const t = useTranslations("adm.list");
  const a = useTranslations("adm");
  const [openId, setOpenId] = useState<string | null>(null);
  const open = rows.find((r) => r.id === openId) ?? null;
  const index = open ? rows.indexOf(open) : -1;

  return (
    <>
      <div className="overflow-hidden rounded-2xl border bg-surface">
        <table className="w-full text-sm">
          <thead className="hidden border-b text-left text-xs font-medium text-muted-foreground sm:table-header-group">
            <tr>
              <th scope="col" className="w-10 px-4 py-2.5 font-medium">#</th>
              <th scope="col" className="px-2 py-2.5 font-medium">{t("college")}</th>
              <th scope="col" className="px-2 py-2.5 font-medium">{t("status")}</th>
              <th scope="col" className="px-2 py-2.5 font-medium">{t("round")}</th>
              <th scope="col" className="px-2 py-2.5 font-medium">{t("progress")}</th>
              <th scope="col" className="w-12 px-4 py-2.5"><span className="sr-only">{t("edit")}</span></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((r, i) => (
              <tr key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 sm:table-row sm:p-0">
                <td className="hidden px-4 py-3 text-muted-foreground tabular-nums sm:table-cell">{i + 1}</td>
                <td className="min-w-0 basis-full sm:basis-auto sm:px-2 sm:py-3">
                  <span className="flex flex-wrap items-center gap-2">
                    <Link href={`/colleges/${r.slug}`} className="font-semibold hover:underline">
                      {r.name}
                    </Link>
                    <Badge variant={r.fit ? FIT_VARIANT[r.fit] : "outline"}>{r.fit ? a(`fit.${r.fit}`) : a("fit.unknown")}</Badge>
                  </span>
                </td>
                <td className="text-muted-foreground sm:px-2 sm:py-3 sm:text-foreground">{a(`status.${r.status}`)}</td>
                <td className="text-muted-foreground sm:px-2 sm:py-3">{r.round ? a(`rounds.${r.round}` as "rounds.REGULAR") : t("noRound")}</td>
                <td className="sm:px-2 sm:py-3">
                  <Link href={`/applications/${r.slug}`} className="text-muted-foreground tabular-nums hover:text-foreground hover:underline">
                    {t("steps", { done: r.stepsDone, total: r.stepsTotal })}
                  </Link>
                </td>
                <td className="ms-auto sm:px-4 sm:py-2 sm:text-right">
                  <Button size="icon" variant="ghost" aria-label={t("editName", { name: r.name })} onClick={() => setOpenId(r.id)}>
                    <Pencil aria-hidden />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Sheet open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {open && <EntryPanel key={open.id} r={open} index={index} ids={rows.map((x) => x.id)} onDone={() => setOpenId(null)} />}
        </SheetContent>
      </Sheet>
    </>
  );
}

function EntryPanel({ r, index, ids, onDone }: { r: ListRow; index: number; ids: string[]; onDone: () => void }) {
  const t = useTranslations("adm.list");
  const a = useTranslations("adm");
  const { pending, run } = useAction();
  const patch = (p: Record<string, unknown>) => run(() => updateListEntry(r.id, p));
  const move = (by: number) => {
    const next = [...ids];
    const [x] = next.splice(index, 1);
    next.splice(index + by, 0, x!);
    run(() => saveListOrder(next));
  };

  return (
    <>
      <SheetHeader className="border-b pe-12">
        <SheetTitle className="text-lg">{r.name}</SheetTitle>
        <SheetDescription>
          <Link href={`/applications/${r.slug}`} className="font-medium text-primary hover:underline">
            {t("steps", { done: r.stepsDone, total: r.stepsTotal })}
          </Link>
        </SheetDescription>
      </SheetHeader>
      <div className="grid gap-4 px-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="e-status">{t("status")}</Label>
            <select id="e-status" className={selectClass} defaultValue={r.status} onChange={(e) => patch({ status: e.target.value })}>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {a(`status.${s}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="e-round">{t("round")}</Label>
            <select id="e-round" className={selectClass} defaultValue={r.round ?? ""} onChange={(e) => patch({ round: e.target.value || null })}>
              <option value="">{t("noRound")}</option>
              {r.rounds.map((k) => (
                <option key={k} value={k}>
                  {a(`rounds.${k}` as "rounds.REGULAR")}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="e-fit">{t("fit")}</Label>
            <select id="e-fit" className={selectClass} defaultValue={r.fitOverride ?? ""} onChange={(e) => patch({ fitOverride: e.target.value || null })}>
              <option value="">{t("fitAuto", { fit: r.computedFit ? a(`fit.${r.computedFit}`) : a("fit.unknown") })}</option>
              {(["REACH", "MATCH", "SAFETY"] as const).map((f) => (
                <option key={f} value={f}>
                  {a(`fit.${f}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="e-rating">{t("rating")}</Label>
            <select id="e-rating" className={selectClass} defaultValue={r.rating ?? ""} onChange={(e) => patch({ rating: e.target.value ? Number(e.target.value) : null })}>
              <option value="">{t("noRating")}</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {t("stars", { n })}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="e-notes">{a("common.notes")}</Label>
          <Textarea
            id="e-notes"
            defaultValue={r.notes ?? ""}
            maxLength={4000}
            rows={3}
            onBlur={(e) => e.target.value !== (r.notes ?? "") && patch({ notes: e.target.value || null })}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="e-aid">{t("aidOffered")}</Label>
            <Input id="e-aid" type="number" min={0} defaultValue={r.aidOffered ?? ""} onBlur={(e) => patch({ aidOffered: e.target.value ? Math.round(Number(e.target.value)) : null })} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="e-net">{t("netCost")}</Label>
            <Input id="e-net" type="number" min={0} defaultValue={r.netCost ?? ""} onBlur={(e) => patch({ netCost: e.target.value ? Math.round(Number(e.target.value)) : null })} />
          </div>
        </div>
      </div>
      <SheetFooter className="flex-row flex-wrap items-center gap-2 border-t">
        <Button size="sm" variant="outline" disabled={pending || index === 0} onClick={() => move(-1)}>
          <ArrowUp aria-hidden />
          {t("moveUp")}
        </Button>
        <Button size="sm" variant="outline" disabled={pending || index === ids.length - 1} onClick={() => move(1)}>
          <ArrowDown aria-hidden />
          {t("moveDown")}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="ms-auto text-danger-ink"
          disabled={pending}
          onClick={() => run(() => removeCollege(r.collegeId), { onOk: onDone })}
        >
          <Trash2 aria-hidden />
          {t("removeShort")}
        </Button>
      </SheetFooter>
    </>
  );
}

/** Paste a list of college names, one per line. */
export function PasteList() {
  const t = useTranslations("adm.list.paste");
  const { pending, run } = useAction();
  const [text, setText] = useState("");
  const [result, setResult] = useState<{ added: string[]; notFound: string[]; limitHit: boolean } | null>(null);
  const close = useCloseDialog();
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => pasteCollegeList(text), {
          onOk: (r) => {
            setResult(r);
            setText("");
            // Everything was added: close the dialog and confirm with a toast, since the dialog's own note goes with it.
            if (r.notFound.length === 0 && !r.limitHit) {
              toast.success(t("added", { n: r.added.length }));
              close();
            }
          },
        });
      }}
    >
      <Label htmlFor="paste" className="sr-only">{t("label")}</Label>
      <Textarea id="paste" rows={4} className="min-h-28" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("placeholder")} maxLength={5000} />
      <Button type="submit" disabled={pending || !text.trim()}>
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
