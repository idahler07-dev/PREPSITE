"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createDeadline, removeDeadline, toggleDeadline } from "@/server/actions/admissions";
import { selectClass, useAction } from "./use-action";
import { useCloseDialog } from "@/components/layout/add-dialog";

export function AddDeadline({ colleges }: { colleges: { id: string; name: string }[] }) {
  const t = useTranslations("adm.deadlines.add");
  const { pending, run } = useAction();
  const [title, setTitle] = useState("");
  const [dueOn, setDueOn] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const close = useCloseDialog();
  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => createDeadline({ title, dueOn, collegeId: collegeId || null }), { success: t("added"), onOk: () => (setTitle(""), setDueOn(""), close()) });
      }}
    >
      <div className="grid gap-1.5 sm:col-span-2">
        <Label htmlFor="dl-title">{t("title")}</Label>
        <Input id="dl-title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="dl-date">{t("date")}</Label>
        <Input id="dl-date" type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} required />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="dl-college">{t("college")}</Label>
        <select id="dl-college" className={selectClass} value={collegeId} onChange={(e) => setCollegeId(e.target.value)}>
          <option value="">{t("noCollege")}</option>
          {colleges.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {t("submit")}
        </Button>
      </div>
    </form>
  );
}

export function OwnDeadlineControls({ id, done, title }: { id: string; done: boolean; title: string }) {
  const t = useTranslations("adm.deadlines");
  const { pending, run } = useAction();
  return (
    <span className="flex items-center gap-2">
      <label className="flex items-center gap-1.5 text-sm">
        <input type="checkbox" className="size-4" checked={done} disabled={pending} onChange={(e) => run(() => toggleDeadline(id, e.target.checked))} />
        {t("done")}
      </label>
      <Button size="icon" variant="ghost" aria-label={t("delete", { title })} disabled={pending} onClick={() => run(() => removeDeadline(id))}>
        <Trash2 aria-hidden />
      </Button>
    </span>
  );
}
