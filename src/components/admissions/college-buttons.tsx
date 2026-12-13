"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Link, useRouter } from "@/i18n/navigation";
import { addCollege, newEssay, removeCollege, reportCollege } from "@/server/actions/admissions";
import { selectClass, useAction } from "./use-action";

/** Add or remove a college from the student's list. Signed-out visitors get a sign-in link. */
export function ListButton({ collegeId, onList, signedIn, next }: { collegeId: string; onList: boolean; signedIn: boolean; next: string }) {
  const t = useTranslations("adm.common");
  const { pending, run } = useAction();
  if (!signedIn) {
    return (
      <Button asChild size="sm" variant="outline">
        <Link href={`/login?next=${encodeURIComponent(next)}`}>{t("signInToSave")}</Link>
      </Button>
    );
  }
  return onList ? (
    <Button size="sm" variant="ghost" className="text-primary" disabled={pending} onClick={() => run(() => removeCollege(collegeId))} aria-pressed>
      <Check className="size-4" aria-hidden /> {t("added")}
    </Button>
  ) : (
    <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => addCollege(collegeId))}>
      <Plus className="size-4" aria-hidden /> {t("add")}
    </Button>
  );
}

const FIELDS = ["deadline", "acceptance", "sat", "cost", "aid", "requirements", "prompts", "other"] as const;

/** "Report a mistake" on a college page. Goes to the owner's college reports queue. */
export function ReportMistake({ collegeId }: { collegeId: string }) {
  const t = useTranslations("adm.college.report");
  const { pending, run } = useAction();
  const [open, setOpen] = useState(false);
  const [field, setField] = useState<(typeof FIELDS)[number]>("deadline");
  const [message, setMessage] = useState("");
  if (!open)
    return (
      <Button variant="link" size="sm" className="h-auto px-0" onClick={() => setOpen(true)}>
        {t("open")}
      </Button>
    );
  return (
    <form
      className="space-y-3 rounded-lg border p-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => reportCollege(collegeId, field, message), { success: t("thanks"), onOk: () => (setOpen(false), setMessage("")) });
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="report-field">{t("field")}</Label>
        <select id="report-field" className={selectClass} value={field} onChange={(e) => setField(e.target.value as (typeof FIELDS)[number])}>
          {FIELDS.map((f) => (
            <option key={f} value={f}>
              {t(`fields.${f}`)}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="report-message">{t("message")}</Label>
        <Textarea id="report-message" value={message} onChange={(e) => setMessage(e.target.value)} minLength={3} maxLength={2000} required />
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          {t("send")}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
          {t("cancel")}
        </Button>
      </div>
    </form>
  );
}

/** Start an essay from a college's prompt and open it. */
export function StartEssayButton({ promptId, label }: { promptId: string; label: string }) {
  const router = useRouter();
  const { pending, run } = useAction();
  return (
    <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => newEssay({ promptId, kind: "SUPPLEMENT" }), { refresh: false, onOk: (id) => router.push(`/essays/${id}`) })}>
      {label}
    </Button>
  );
}
