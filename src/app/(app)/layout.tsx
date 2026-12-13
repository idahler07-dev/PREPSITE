import type { ReactNode } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { DeletionBanner } from "@/components/account/deletion-banner";
import { getCurrentUser, isOwner, isReviewer } from "@/server/auth/session";
import { AppShell, type ShellItem } from "@/components/layout/app-shell";
import { navFor, type NavItemDef } from "@/config/navigation";
import { aiAvailable } from "@/server/ai/client";
import { CommandPaletteHost } from "@/components/layout/command-palette-host";
import { ThemeSync } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { PageTransition } from "@/components/motion/page-transition";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CookieNotice } from "@/components/layout/cookie-notice";
import { DemoBanner, showDemoBanner } from "@/components/layout/demo-banner";

/** Signed-in app pages: a sidebar on desktop; a top bar, bottom tabs and the sidebar from ☰ on phones (see AppShell). */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  const demo = showDemoBanner() ? <DemoBanner /> : null;

  // Pages here redirect signed-out visitors to sign in; until then, show the public chrome.
  if (!user) {
    return (
      <div className="flex min-h-dvh flex-col">
        {demo}
        <SiteHeader />
        <main id="main" className="flex flex-1 flex-col">
          {children}
        </main>
        <SiteFooter />
        <CookieNotice />
      </div>
    );
  }

  const t = await getTranslations("nav");
  // One list drives every menu (src/config/navigation.ts); here it gets its labels.
  const nav = navFor({ owner: isOwner(user), reviewer: isReviewer(user), ai: aiAvailable() });
  const label = (i: NavItemDef): ShellItem => ({
    key: i.key,
    href: i.href,
    label: t(i.label),
    short: i.short ? t(i.short) : undefined,
    match: i.match,
    tabs: i.tabs?.map((tab) => ({ ...tab, label: t(tab.label) })),
  });
  const items = (nav.find((s) => s.key === "main")?.items ?? []).map(label);
  const accountItems = (nav.find((s) => s.key === "account")?.items ?? []).map(label);

  const format = await getFormatter();
  const deletion = user.deletionScheduledAt ? (
    <DeletionBanner date={format.dateTime(new Date(user.deletionScheduledAt.getTime() + 7 * 86_400_000), { dateStyle: "long" })} />
  ) : null;
  const who = { name: user.name, email: user.email, isOwner: isOwner(user), isReviewer: isReviewer(user) };

  return (
    <AppShell
      items={items}
      accountItems={accountItems}
      account={<UserMenu {...who} />}
      accountRow={<UserMenu {...who} variant="row" />}
      extras={<ThemeSync theme={user.theme} />}
      banner={deletion ?? demo}
    >
      <PageTransition>{children}</PageTransition>
      <CommandPaletteHost signedIn />
    </AppShell>
  );
}
