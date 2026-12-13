import { getTranslations } from "next-intl/server";
import { Download } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import { Container, PageHeader } from "@/components/layout/page-header";
import { CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NameForm } from "@/components/account/name-form";
import { DeleteAccount } from "@/components/account/delete-account";
import { SettingsGroup } from "@/components/account/settings-group";
import { AdmissionsProfileForm } from "@/components/admissions/profile-form";
import { profileValue } from "@/lib/admissions/profile";

export async function generateMetadata() {
  const t = await getTranslations("settings");
  return { title: t("profile") };
}

/** Settings, first tab: who you are, your admissions profile, and your data. The other tabs are SAT goal, Preferences and Plan and payments. */
export default async function SettingsPage() {
  const user = await requireUser("/settings");
  const t = await getTranslations("settings");
  return (
    <Container>
      <PageHeader title={t("profile")} />
      <SettingsGroup title={t("account")} className="space-y-4">
        <NameForm name={user.name ?? ""} />
        <dl className="grid gap-2 text-sm sm:grid-cols-3">
          <dt className="font-medium">{t("email")}</dt>
          <dd className="text-muted-foreground sm:col-span-2">{user.email ?? t("notConnected")}</dd>
          <dt className="font-medium">{t("telegram")}</dt>
          <dd className="text-muted-foreground sm:col-span-2">{user.telegramUsername ? `@${user.telegramUsername}` : t("notConnected")}</dd>
        </dl>
      </SettingsGroup>
      <SettingsGroup title={t("admissions")}>
        <AdmissionsProfileForm mode="settings" value={profileValue(user)} />
      </SettingsGroup>
      <SettingsGroup title={t("data")} className="space-y-6">
        <div className="space-y-2">
          <h3 className="font-medium">{t("exportTitle")}</h3>
          <CardDescription>{t("exportBody")}</CardDescription>
          <Button asChild variant="outline">
            <a href="/api/me/export" download>
              <Download aria-hidden /> {t("exportButton")}
            </a>
          </Button>
        </div>
        <div className="space-y-2 border-t pt-6">
          <h3 className="font-medium text-destructive">{t("deleteTitle")}</h3>
          <CardDescription>{t("deleteBody")}</CardDescription>
          <DeleteAccount />
        </div>
      </SettingsGroup>
    </Container>
  );
}
