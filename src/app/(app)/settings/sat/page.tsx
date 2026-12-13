import { getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { Container, PageHeader } from "@/components/layout/page-header";
import { GoalForm } from "@/components/account/goal-form";
import { SettingsGroup } from "@/components/account/settings-group";

export async function generateMetadata() {
  const t = await getTranslations("settings");
  return { title: t("satGoal") };
}

/** Settings, SAT goal tab: test date, target and current score. The study plan and SAT overview link here. */
export default async function SatGoalPage() {
  const user = await requireUser("/settings/sat");
  const t = await getTranslations("settings");
  return (
    <Container>
      <PageHeader title={t("satGoal")} description={t("satGoalHelp")} />
      <SettingsGroup title={t("goal")}>
        <GoalForm
          mode="settings"
          defaults={{
            testDate: user.testDate?.toISOString().slice(0, 10) ?? "",
            targetScore: user.targetScore?.toString() ?? "",
            currentScore: user.currentScore?.toString() ?? "",
          }}
        />
      </SettingsGroup>
    </Container>
  );
}
