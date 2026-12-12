"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@/i18n/navigation";
import { createTheme, newEssay, removeTheme } from "@/server/actions/admissions";
import { selectClass, useAction } from "./use-action";

const KINDS = ["PERSONAL", "SUPPLEMENT", "ACTIVITY", "OTHER"] as const;

export function NewEssayForm({ colleges }: { colleges: { id: string; name: string }[] }) {
  const t = useTranslations("adm.essays.new");
  const router = useRouter();
  const { pending, run } = useAction();
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<(typeof KINDS)[number]>("PERSONAL");
  const [prompt, setPrompt] = useState("");
  const [limit, setLimit] = useState("");
  const [collegeId, setCollegeId] = useState("");
  return (
    <form
      className="grid gap-3 rounded-2xl border bg-surface p-5 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => newEssay({ title, kind, prompt: prompt || null, wordLimit: limit ? Number(limit) : null, collegeId: collegeId || null }), {
          refresh: false,
          onOk: (id) => router.push(`/essays/${id}`),
        });
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="ne-title">{t("title")}</Label>
        <Input id="ne-title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="ne-kind">{t("kind")}</Label>
        <select id="ne-kind" className={selectClass} value={kind} onChange={(e) => setKind(e.target.value as (typeof KINDS)[number])}>
          {KINDS.map((k) => (
            <option key={k} value={k}>
              {t(`kinds.${k}`)}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5 sm:col-span-2">
        <Label htmlFor="ne-prompt">{t("prompt")}</Label>
        <Textarea id="ne-prompt" rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={2000} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="ne-limit">{t("limit")}</Label>
        <Input id="ne-limit" type="number" min={10} max={5000} value={limit} onChange={(e) => setLimit(e.target.value)} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="ne-college">{t("college")}</Label>
        <select id="ne-college" className={selectClass} value={collegeId} onChange={(e) => setCollegeId(e.target.value)}>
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

export function ThemeForm() {
  const t = useTranslations("adm.brainstorm");
  const { pending, run } = useAction();
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  return (
    <form
      className="grid gap-3 rounded-2xl border bg-surface p-5"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => createTheme(title, notes), { onOk: () => (setTitle(""), setNotes("")) });
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="th-title">{t("themeTitle")}</Label>
        <Input id="th-title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="th-notes">{t("themeNotes")}</Label>
        <Textarea id="th-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={4000} />
      </div>
      <Button type="submit" disabled={pending} className="justify-self-start">
        {t("add")}
      </Button>
    </form>
  );
}

export function DeleteTheme({ id, title }: { id: string; title: string }) {
  const t = useTranslations("adm.brainstorm");
  const { pending, run } = useAction();
  return (
    <Button size="icon" variant="ghost" aria-label={t("delete", { title })} disabled={pending} onClick={() => run(() => removeTheme(id))}>
      <Trash2 aria-hidden />
    </Button>
  );
}
