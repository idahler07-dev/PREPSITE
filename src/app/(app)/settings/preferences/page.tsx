import { getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { Container, PageHeader } from "@/components/layout/page-header";
import { NotificationSettings } from "@/components/account/notification-settings";
import { SettingsGroup } from "@/components/account/settings-group";
import { ThemeSegmented } from "@/components/layout/theme-toggle";
import { resolvePrefs } from "@/config/notifications";
import { db } from "@/lib/db";

export async function generateMetadata() {
  const t = await getTranslations("settings");
  return { title: t("preferences") };
}

/** Settings, Preferences tab: light or dark, and which messages you get. */
export default async function PreferencesPage() {
  const user = await requireUser("/settings/preferences");
  const t = await getTranslations("settings");
  const prefs = await db.user.findUnique({ where: { id: user.id }, select: { notificationPrefs: true, telegramId: true } });
  return (
    <Container>
      <PageHeader title={t("preferences")} />
      <SettingsGroup title={t("theme")}>
        <ThemeSegmented signedIn />
      </SettingsGroup>
      <SettingsGroup title={t("notifications.title")}>
        <NotificationSettings initial={resolvePrefs(prefs?.notificationPrefs)} hasEmail={!!user.email} hasTelegram={!!user.telegramUsername || !!prefs?.telegramId} />
      </SettingsGroup>
    </Container>
  );
}
