"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { STEP_STATES } from "@/lib/admissions/tracker";
import { changeRecommender, createRecommender, removeRecommender, updateStep } from "@/server/actions/admissions";
import { selectClass, useAction } from "./use-action";
import { useCloseDialog } from "@/components/layout/add-dialog";

export function StepRow({ entryId, kind, state, note }: { entryId: string; kind: string; state: string; note: string | null }) {
  const t = useTranslations("adm");
  const { pending, run } = useAction();
  const label = t(`steps.${kind}` as "steps.FORM");
  return (
    <li className="grid gap-2 px-4 py-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
      <span className="font-semibold">{label}</span>
      <select aria-label={t("tracker.stateOf", { step: label })} className={selectClass} defaultValue={state} disabled={pending} onChange={(e) => run(() => updateStep(entryId, kind, e.target.value))}>
        {STEP_STATES.map((s) => (
          <option key={s} value={s}>
            {t(`stepState.${s}`)}
          </option>
        ))}
      </select>
      <Input
        aria-label={t("tracker.noteOf", { step: label })}
        placeholder={t("tracker.notePlaceholder")}
        defaultValue={note ?? ""}
        maxLength={1000}
        onBlur={(e) => e.target.value !== (note ?? "") && run(() => updateStep(entryId, kind, state, e.target.value || null))}
      />
    </li>
  );
}

const ROLES = ["TEACHER", "COUNSELOR", "OTHER"] as const;
const REC_STATES = ["NOT_ASKED", "ASKED", "AGREED", "SUBMITTED"] as const;

export function Recommenders({ rows }: { rows: { id: string; name: string; role: string; subject: string | null; state: (typeof REC_STATES)[number]; askedOn: string | null }[] }) {
  const t = useTranslations("adm.tracker.recs");
  const { pending, run } = useAction();
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{t("none")}</p>;
  return (
        <ul className="divide-y overflow-hidden rounded-2xl border bg-surface">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
              <span>
                <span className="font-semibold">{r.name}</span> · {t(`roles.${r.role as (typeof ROLES)[number]}`)}
                {r.subject ? ` · ${r.subject}` : ""}
                {r.askedOn ? ` · ${t("askedOn", { date: r.askedOn })}` : ""}
              </span>
              <span className="flex items-center gap-2">
                <select aria-label={t("stateOf", { name: r.name })} className={selectClass} defaultValue={r.state} disabled={pending} onChange={(e) => run(() => changeRecommender(r.id, { state: e.target.value }))}>
                  {REC_STATES.map((s) => (
                    <option key={s} value={s}>
                      {t(`states.${s}`)}
                    </option>
                  ))}
                </select>
                <Button size="icon" variant="ghost" aria-label={t("remove", { name: r.name })} disabled={pending} onClick={() => run(() => removeRecommender(r.id))}>
                  <Trash2 aria-hidden />
                </Button>
              </span>
            </li>
          ))}
        </ul>
  );
}

/** The add-a-recommender form, shown in the "+ Add" dialog. */
export function RecommenderForm() {
  const t = useTranslations("adm.tracker.recs");
  const { pending, run } = useAction();
  const close = useCloseDialog();
  const [name, setName] = useState("");
  const [role, setRole] = useState<(typeof ROLES)[number]>("TEACHER");
  const [subject, setSubject] = useState("");
  return (
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => createRecommender({ name, role, subject: subject || null }), { onOk: () => (setName(""), setSubject(""), close()) });
        }}
      >
        <div className="grid gap-1.5">
          <Label htmlFor="rec-name">{t("name")}</Label>
          <Input id="rec-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="rec-role">{t("role")}</Label>
          <select id="rec-role" className={selectClass} value={role} onChange={(e) => setRole(e.target.value as (typeof ROLES)[number])}>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {t(`roles.${r}`)}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="rec-subject">{t("subject")}</Label>
          <Input id="rec-subject" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={80} />
        </div>
        <Button type="submit" disabled={pending} className="justify-self-start">
          {t("add")}
        </Button>
      </form>
  );
}
