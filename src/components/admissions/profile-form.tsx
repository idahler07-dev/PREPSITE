"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "@/i18n/navigation";
import { GRADES, STUDY_MINUTES, STUDY_TIMES, readAdmissionsForm } from "@/lib/admissions/profile";
import { saveAdmissionsProfile } from "@/server/actions/admissions";
import { selectClass, useAction } from "@/components/admissions/use-action";

/** The profile fields alone, for use inside another form (onboarding). Field names match readAdmissionsForm. */
export function AdmissionsFields({ value }: { value: ProfileValue }) {
  const t = useTranslations("adm.profile");
  const year = new Date().getFullYear();
  const years = Array.from({ length: 6 }, (_, i) => year + i);
  return (
    <>
      <input type="hidden" name="admissions" value="1" />
      <div className="grid gap-1.5">
        <Label htmlFor="ap-grade">{t("grade")}</Label>
        <select id="ap-grade" name="grade" defaultValue={value.grade ?? ""} className={selectClass}>
          <option value="">{t("notSaying")}</option>
          {GRADES.map((g) => (
            <option key={g} value={g}>
              {t(`grades.${g}`)}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="ap-country">{t("country")}</Label>
        <Input id="ap-country" name="country" defaultValue={value.country ?? ""} maxLength={2} placeholder={t("countryHint")} className="uppercase" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="ap-start">{t("startYear")}</Label>
        <select id="ap-start" name="startYear" defaultValue={value.startYear?.toString() ?? ""} className={selectClass}>
          <option value="">{t("notSure")}</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="ap-applying">{t("applyingUS")}</Label>
        <select id="ap-applying" name="applyingUS" defaultValue={value.applyingUS == null ? "" : value.applyingUS ? "yes" : "no"} className={selectClass}>
          <option value="">{t("notSure")}</option>
          <option value="yes">{t("yes")}</option>
          <option value="no">{t("no")}</option>
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="ap-minutes">{t("studyMinutes")}</Label>
        <select id="ap-minutes" name="studyMinutes" defaultValue={value.studyMinutes?.toString() ?? ""} className={selectClass}>
          <option value="">{t("notSure")}</option>
          {STUDY_MINUTES.map((m) => (
            <option key={m} value={m}>
              {t("minutes", { n: m })}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="ap-time">{t("studyTime")}</Label>
        <select id="ap-time" name="studyTime" defaultValue={value.studyTime ?? ""} className={selectClass}>
          <option value="">{t("notSure")}</option>
          {STUDY_TIMES.map((s) => (
            <option key={s} value={s}>
              {t(`times.${s}`)}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}

export interface ProfileValue {
  grade: string | null;
  country: string | null;
  startYear: number | null;
  studyMinutes: number | null;
  studyTime: string | null;
  applyingUS: boolean | null;
  parentEmail: string | null;
  parentSeesEssays: boolean;
}

/** Admissions profile: grade, country, start year, daily time, applying to the US, and the parent report. */
export function AdmissionsProfileForm({ value, mode, nextHref }: { value: ProfileValue; mode: "onboarding" | "settings"; nextHref?: string }) {
  const t = useTranslations("adm.profile");
  const router = useRouter();
  const { pending, run } = useAction();
  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        run(
          () =>
            saveAdmissionsProfile({
              ...readAdmissionsForm(f),
              ...(mode === "settings" ? { parentEmail: String(f.get("parentEmail") ?? ""), parentSeesEssays: f.get("parentSeesEssays") === "on" } : {}),
            }),
          { success: t("saved"), refresh: !nextHref, onOk: () => nextHref && router.push(nextHref) },
        );
      }}
    >
      <AdmissionsFields value={value} />
      {mode === "settings" && (
        <>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="ap-parent">{t("parentEmail")}</Label>
            <Input id="ap-parent" name="parentEmail" type="email" defaultValue={value.parentEmail ?? ""} />
            <p className="text-sm text-muted-foreground">{t("parentHint")}</p>
          </div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" name="parentSeesEssays" defaultChecked={value.parentSeesEssays} className="size-4" />
            {t("parentSeesEssays")}
          </label>
        </>
      )}
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {mode === "onboarding" ? t("continue") : t("save")}
        </Button>
        {nextHref && (
          <Button type="button" variant="ghost" onClick={() => router.push(nextHref)}>
            {t("skip")}
          </Button>
        )}
      </div>
    </form>
  );
}
