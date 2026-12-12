"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@/i18n/navigation";
import { REQUIREMENT_KINDS, ROUND_KINDS } from "@/lib/admissions/requirements";
import {
  addCollegeByHand,
  addCollegePrompt,
  addCollegeSource,
  importColleges,
  removeCollegePrompt,
  removeCollegeRecord,
  removeCollegeRound,
  removeCollegeSource,
  resolveCollegeReport,
  saveCollegeFacts,
  saveCollegeRequirements,
  saveCollegeRound,
} from "@/server/actions/admin/colleges";
import { selectClass, useAction } from "@/components/admissions/use-action";

export function ImportColleges() {
  const t = useTranslations("adm.manage.import");
  const { pending, run } = useAction();
  const [names, setNames] = useState("");
  const [result, setResult] = useState<{ imported: string[]; missed: string[] } | null>(null);
  return (
    <div className="space-y-3 rounded-xl border p-4">
      <Label htmlFor="import-names">{t("label")}</Label>
      <Textarea id="import-names" rows={5} value={names} onChange={(e) => setNames(e.target.value)} placeholder={t("placeholder")} />
      <div className="flex flex-wrap gap-2">
        <Button disabled={pending || !names.trim()} onClick={() => run(() => importColleges(names, false), { onOk: setResult })}>
          {pending ? t("working") : t("submit")}
        </Button>
        <Button variant="outline" disabled={pending} onClick={() => run(() => importColleges("", true), { onOk: setResult })}>
          {t("starter")}
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">{t("hint")}</p>
      {result && (
        <div role="status" className="text-sm">
          <p>{t("imported", { n: result.imported.length })}</p>
          {result.missed.length > 0 && <p>{t("missed", { names: result.missed.join(", ") })}</p>}
        </div>
      )}
    </div>
  );
}

export function AddByHand() {
  const t = useTranslations("adm.manage.byHand");
  const router = useRouter();
  const { pending, run } = useAction();
  const [name, setName] = useState("");
  const [state, setState] = useState("");
  return (
    <form
      className="flex flex-wrap items-end gap-2 rounded-xl border p-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => addCollegeByHand(name, state), { refresh: false, onOk: (id) => router.push(`/manage/colleges/${id}`) });
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="bh-name">{t("name")}</Label>
        <Input id="bh-name" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="bh-state">{t("state")}</Label>
        <Input id="bh-state" value={state} onChange={(e) => setState(e.target.value)} maxLength={2} className="w-20" />
      </div>
      <Button type="submit" disabled={pending}>
        {t("submit")}
      </Button>
    </form>
  );
}

export interface FactsValue {
  name: string;
  city: string | null;
  state: string | null;
  control: string | null;
  undergradSize: number | null;
  acceptanceRate: number | null;
  sat25: number | null;
  sat75: number | null;
  testPolicy: string;
  intlAid: string;
  costOfAttendance: number | null;
  tuitionOutOfState: number | null;
  majors: string[];
  website: string | null;
  timeZone: string;
  aidNote: string | null;
  cssProfile: boolean;
  published: boolean;
}

const num = (s: FormDataEntryValue | null) => (s === null || String(s).trim() === "" ? null : Number(s));
const str = (s: FormDataEntryValue | null) => (s === null || String(s).trim() === "" ? null : String(s).trim());

export function FactsForm({ collegeId, value }: { collegeId: string; value: FactsValue }) {
  const t = useTranslations("adm.manage.facts");
  const router = useRouter();
  const { pending, run } = useAction();
  const field = (name: keyof FactsValue, type = "text", extra: Record<string, unknown> = {}) => (
    <div className="grid gap-1.5">
      <Label htmlFor={`f-${name}`}>{t(name)}</Label>
      <Input id={`f-${name}`} name={name} type={type} defaultValue={(value[name] as string | number | null) ?? ""} {...extra} />
    </div>
  );
  return (
    <form
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const accept = num(f.get("acceptanceRate"));
        run(
          () =>
            saveCollegeFacts(collegeId, {
              name: String(f.get("name")),
              city: str(f.get("city")),
              state: str(f.get("state")),
              control: str(f.get("control")),
              undergradSize: num(f.get("undergradSize")),
              acceptanceRate: accept == null ? null : accept > 1 ? accept / 100 : accept,
              sat25: num(f.get("sat25")),
              sat75: num(f.get("sat75")),
              testPolicy: String(f.get("testPolicy")),
              intlAid: String(f.get("intlAid")),
              costOfAttendance: num(f.get("costOfAttendance")),
              tuitionOutOfState: num(f.get("tuitionOutOfState")),
              majors: String(f.get("majors") ?? "")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
              website: str(f.get("website")),
              timeZone: String(f.get("timeZone")),
              aidNote: str(f.get("aidNote")),
              cssProfile: f.get("cssProfile") === "on",
              published: f.get("published") === "on",
              markChecked: f.get("markChecked") === "on",
            }),
          { success: t("saved") },
        );
      }}
    >
      {field("name", "text", { required: true })}
      {field("city")}
      {field("state", "text", { maxLength: 2 })}
      <div className="grid gap-1.5">
        <Label htmlFor="f-control">{t("control")}</Label>
        <select id="f-control" name="control" defaultValue={value.control ?? ""} className={selectClass}>
          <option value="">—</option>
          {["PUBLIC", "PRIVATE_NONPROFIT", "PRIVATE_FORPROFIT"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      {field("undergradSize", "number")}
      {field("acceptanceRate", "number", { step: "0.001", min: 0, max: 100 })}
      {field("sat25", "number")}
      {field("sat75", "number")}
      <div className="grid gap-1.5">
        <Label htmlFor="f-testPolicy">{t("testPolicy")}</Label>
        <select id="f-testPolicy" name="testPolicy" defaultValue={value.testPolicy} className={selectClass}>
          {["REQUIRED", "OPTIONAL", "BLIND", "UNKNOWN"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="f-intlAid">{t("intlAid")}</Label>
        <select id="f-intlAid" name="intlAid" defaultValue={value.intlAid} className={selectClass}>
          {["NEED_BLIND", "NEED_AWARE", "LIMITED", "NONE", "UNKNOWN"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      {field("costOfAttendance", "number")}
      {field("tuitionOutOfState", "number")}
      {field("website", "url")}
      {field("timeZone")}
      <div className="grid gap-1.5 sm:col-span-2 lg:col-span-3">
        <Label htmlFor="f-majors">{t("majors")}</Label>
        <Input id="f-majors" name="majors" defaultValue={value.majors.join(", ")} />
      </div>
      <div className="grid gap-1.5 sm:col-span-2 lg:col-span-3">
        <Label htmlFor="f-aidNote">{t("aidNote")}</Label>
        <Textarea id="f-aidNote" name="aidNote" rows={3} defaultValue={value.aidNote ?? ""} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="cssProfile" defaultChecked={value.cssProfile} className="size-4" /> {t("cssProfile")}
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" defaultChecked={value.published} className="size-4" /> {t("published")}
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="markChecked" className="size-4" /> {t("markChecked")}
      </label>
      <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
        <Button type="submit" disabled={pending}>
          {t("save")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="ms-auto text-destructive"
          disabled={pending}
          onClick={() => window.confirm(t("deleteConfirm")) && run(() => removeCollegeRecord(collegeId), { refresh: false, onOk: () => router.push("/manage/colleges") })}
        >
          {t("delete")}
        </Button>
      </div>
    </form>
  );
}

export function RoundForm({ collegeId, cycleYear }: { collegeId: string; cycleYear: number }) {
  const t = useTranslations("adm.manage.rounds");
  const a = useTranslations("adm");
  const { pending, run } = useAction();
  return (
    <form
      className="grid gap-3 rounded-xl border p-4 sm:grid-cols-3"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        run(
          () =>
            saveCollegeRound(collegeId, {
              kind: String(f.get("kind")),
              cycleYear: Number(f.get("cycleYear")),
              deadline: str(f.get("deadline")),
              aidDeadline: str(f.get("aidDeadline")),
              decisionBy: str(f.get("decisionBy")),
              sourceUrl: str(f.get("sourceUrl")),
            }),
          { success: t("saved") },
        );
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="r-kind">{t("kind")}</Label>
        <select id="r-kind" name="kind" className={selectClass}>
          {ROUND_KINDS.map((k) => (
            <option key={k} value={k}>
              {a(`rounds.${k}`)}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="r-cycle">{t("cycleYear")}</Label>
        <Input id="r-cycle" name="cycleYear" type="number" defaultValue={cycleYear} required />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="r-deadline">{t("deadline")}</Label>
        <Input id="r-deadline" name="deadline" type="date" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="r-aid">{t("aidDeadline")}</Label>
        <Input id="r-aid" name="aidDeadline" type="date" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="r-decision">{t("decisionBy")}</Label>
        <Input id="r-decision" name="decisionBy" type="date" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="r-source">{t("sourceUrl")}</Label>
        <Input id="r-source" name="sourceUrl" type="url" required />
      </div>
      <p className="text-sm text-muted-foreground sm:col-span-3">{t("hint")}</p>
      <div className="sm:col-span-3">
        <Button type="submit" disabled={pending}>
          {t("save")}
        </Button>
      </div>
    </form>
  );
}

export function PromptForm({ collegeId, cycleYear }: { collegeId: string; cycleYear: number }) {
  const t = useTranslations("adm.manage.prompts");
  const { pending, run } = useAction();
  return (
    <form
      className="grid gap-3 rounded-xl border p-4 sm:grid-cols-3"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const form = e.currentTarget;
        run(
          () => addCollegePrompt(collegeId, { cycleYear: Number(f.get("cycleYear")), prompt: String(f.get("prompt")), wordLimit: num(f.get("wordLimit")), required: f.get("required") === "on" }),
          { onOk: () => form.reset() },
        );
      }}
    >
      <div className="grid gap-1.5 sm:col-span-3">
        <Label htmlFor="p-prompt">{t("prompt")}</Label>
        <Textarea id="p-prompt" name="prompt" rows={3} required />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="p-cycle">{t("cycleYear")}</Label>
        <Input id="p-cycle" name="cycleYear" type="number" defaultValue={cycleYear} required />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="p-limit">{t("wordLimit")}</Label>
        <Input id="p-limit" name="wordLimit" type="number" />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="required" defaultChecked className="size-4" /> {t("required")}
      </label>
      <div className="sm:col-span-3">
        <Button type="submit" disabled={pending}>
          {t("add")}
        </Button>
      </div>
    </form>
  );
}

export function RequirementsForm({ collegeId, value }: { collegeId: string; value: { kind: string; required: boolean; detail: string | null }[] }) {
  const t = useTranslations("adm.manage.requirements");
  const a = useTranslations("adm");
  const { pending, run } = useAction();
  return (
    <form
      className="space-y-2 rounded-xl border p-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const items = REQUIREMENT_KINDS.filter((k) => f.get(`on-${k}`) === "on").map((k) => ({ kind: k, required: f.get(`req-${k}`) === "on", detail: str(f.get(`detail-${k}`)) }));
        run(() => saveCollegeRequirements(collegeId, items), { success: t("saved") });
      }}
    >
      {REQUIREMENT_KINDS.map((k) => {
        const v = value.find((x) => x.kind === k);
        return (
          <div key={k} className="grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name={`on-${k}`} defaultChecked={!!v} className="size-4" /> {a(`requirements.${k}`)}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name={`req-${k}`} defaultChecked={v ? v.required : true} className="size-4" /> {t("required")}
            </label>
            <Input name={`detail-${k}`} aria-label={t("detailFor", { kind: a(`requirements.${k}`) })} defaultValue={v?.detail ?? ""} placeholder={t("detail")} />
          </div>
        );
      })}
      <Button type="submit" disabled={pending}>
        {t("save")}
      </Button>
    </form>
  );
}

export function SourceForm({ collegeId }: { collegeId: string }) {
  const t = useTranslations("adm.manage.sources");
  const { pending, run } = useAction();
  const [field, setField] = useState("deadlines");
  const [link, setLink] = useState("");
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => addCollegeSource(collegeId, field, link), { onOk: () => setLink("") });
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="s-field">{t("field")}</Label>
        <Input id="s-field" value={field} onChange={(e) => setField(e.target.value)} className="w-40" />
      </div>
      <div className="grid flex-1 gap-1.5">
        <Label htmlFor="s-url">{t("url")}</Label>
        <Input id="s-url" type="url" value={link} onChange={(e) => setLink(e.target.value)} required />
      </div>
      <Button type="submit" disabled={pending}>
        {t("add")}
      </Button>
    </form>
  );
}

export function DeleteRow({ kind, collegeId, rowId, label }: { kind: "round" | "prompt" | "source"; collegeId: string; rowId: string; label: string }) {
  const { pending, run } = useAction();
  const fn = kind === "round" ? removeCollegeRound : kind === "prompt" ? removeCollegePrompt : removeCollegeSource;
  return (
    <Button size="icon" variant="ghost" aria-label={label} disabled={pending} onClick={() => run(() => fn(collegeId, rowId))}>
      <Trash2 aria-hidden />
    </Button>
  );
}

export function ReportButtons({ reportId }: { reportId: string }) {
  const t = useTranslations("adm.manage.reports");
  const { pending, run } = useAction();
  return (
    <span className="flex gap-2">
      <Button size="sm" disabled={pending} onClick={() => run(() => resolveCollegeReport(reportId, "FIXED"))}>
        {t("fixed")}
      </Button>
      <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(() => resolveCollegeReport(reportId, "DISMISSED"))}>
        {t("dismiss")}
      </Button>
    </span>
  );
}
