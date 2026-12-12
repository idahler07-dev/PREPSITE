import { getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { GoalForm } from "@/components/account/goal-form";
import { AdmissionsFields } from "@/components/admissions/profile-form";
import { profileValue } from "@/lib/admissions/profile";

export default async function OnboardingPage() {
  const user = await requireUser("/onboarding");
  const t = await getTranslations("onboarding");
  const p = await getTranslations("adm.profile");
  return (
    <div className="mx-auto w-full max-w-[720px] px-4 pt-6 pb-16 sm:px-6 lg:pt-10">
      <h1 className="font-display text-[1.75rem] leading-tight font-bold tracking-tight lg:text-[2rem]">{t("title")}</h1>
      <p className="mt-1.5 max-w-[65ch] text-base text-muted-foreground">{t("subtitle")}</p>
      <div className="my-8 flex items-end gap-4">
        <p className="mb-6 rounded-2xl rounded-bl-md border bg-surface px-4 py-3 text-small shadow-sm">{t("tip")}</p>
      </div>
      <GoalForm
        mode="onboarding"
        defaults={{
          testDate: user.testDate?.toISOString().slice(0, 10) ?? "",
          targetScore: user.targetScore?.toString() ?? "",
          currentScore: user.currentScore?.toString() ?? "",
        }}
        extra={
          <fieldset className="grid gap-4 rounded-2xl border bg-surface p-5 sm:grid-cols-2">
            <legend className="px-1 text-sm font-semibold">{p("title")}</legend>
            <p className="text-sm text-muted-foreground sm:col-span-2">{p("description")}</p>
            <AdmissionsFields value={profileValue(user)} />
          </fieldset>
        }
      />
    </div>
  );
}
