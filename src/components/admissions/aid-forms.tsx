"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { INCOME_BANDS, PAYERS, SAVINGS_BANDS } from "@/lib/admissions/aid";
import { STEP_STATES } from "@/lib/admissions/tracker";
import { saveAid, updateAidForm } from "@/server/actions/admissions";
import { selectClass, useAction } from "./use-action";
import { useCloseDialog } from "@/components/layout/add-dialog";

export interface AidProfileValue {
  incomeBand: string | null;
  savingsBand: string | null;
  currency: string;
  payer: string | null;
  canPayUsd: number | null;
  needsAid: boolean;
}

export function AidProfileForm({ value }: { value: AidProfileValue | null }) {
  const t = useTranslations("adm.aid.profile");
  const { pending, run } = useAction();
  const close = useCloseDialog();
  const [v, setV] = useState<AidProfileValue>(value ?? { incomeBand: null, savingsBand: null, currency: "USD", payer: null, canPayUsd: null, needsAid: false });
  const sel = (key: "incomeBand" | "savingsBand" | "payer", options: readonly string[]) => (
    <div className="grid gap-1.5">
      <Label htmlFor={`aid-${key}`}>{t(key)}</Label>
      <select id={`aid-${key}`} className={selectClass} value={v[key] ?? ""} onChange={(e) => setV({ ...v, [key]: e.target.value || null })}>
        <option value="">{t("preferNot")}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {t(`${key}Options.${o}` as "incomeBandOptions.UNDER_10K")}
          </option>
        ))}
      </select>
    </div>
  );
  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveAid(v), { success: t("saved"), onOk: close });
      }}
    >
      {sel("incomeBand", INCOME_BANDS)}
      {sel("savingsBand", SAVINGS_BANDS)}
      {sel("payer", PAYERS)}
      <div className="grid gap-1.5">
        <Label htmlFor="aid-canPay">{t("canPay")}</Label>
        <Input id="aid-canPay" type="number" min={0} value={v.canPayUsd ?? ""} onChange={(e) => setV({ ...v, canPayUsd: e.target.value ? Math.round(Number(e.target.value)) : null })} />
      </div>
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" className="size-4" checked={v.needsAid} onChange={(e) => setV({ ...v, needsAid: e.target.checked })} />
        {t("needsAid")}
      </label>
      <p className="text-sm text-muted-foreground sm:col-span-2">{t("private")}</p>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {t("save")}
        </Button>
      </div>
    </form>
  );
}

export function AidFormRow({ kind, state, dueOn, label }: { kind: string; state: string; dueOn: string | null; label: string }) {
  const t = useTranslations("adm");
  const { pending, run } = useAction();
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
      <span className="font-semibold">{label}</span>
      <span className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor={`form-state-${kind}`}>
          {t("aid.forms.state", { form: label })}
        </label>
        <select id={`form-state-${kind}`} className={selectClass} defaultValue={state} disabled={pending} onChange={(e) => run(() => updateAidForm(kind, e.target.value, dueOn))}>
          {STEP_STATES.map((s) => (
            <option key={s} value={s}>
              {t(`stepState.${s}`)}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor={`form-due-${kind}`}>
          {t("aid.forms.due", { form: label })}
        </label>
        <Input id={`form-due-${kind}`} type="date" className="w-40" defaultValue={dueOn ?? ""} disabled={pending} onChange={(e) => run(() => updateAidForm(kind, state, e.target.value || null))} />
      </span>
    </li>
  );
}
