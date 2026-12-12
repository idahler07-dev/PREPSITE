import type { ReactNode } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { DeletionBanner } from "@/components/account/deletion-banner";
import { getCurrentUser, isOwner, isReviewer } from "@/server/auth/session";
import { AppShell, ShellMenuButton, type ShellPhoneTab, type ShellSection } from "@/components/layout/app-shell";
import { navForRoles, PHONE_TABS } from "@/config/navigation";
import { TopStats } from "@/components/layout/top-stats";
import { topBarStats } from "@/server/stats/topbar";
import { Logo } from "@/components/layout/logo";
import { CommandPaletteButton } from "@/components/layout/command-palette-button";
import { CommandPaletteHost } from "@/components/layout/command-palette-host";
import { ThemeOrb, ThemeSync } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { PageTransition } from "@/components/motion/page-transition";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CookieNotice } from "@/components/layout/cookie-notice";
import { DemoBanner, showDemoBanner } from "@/components/layout/demo-banner";

/** Signed-in app pages: a grouped sidebar (desktop) or five bottom tabs and a ☰ menu (phones), and a top bar with days to the SAT, streak, XP and estimated score. */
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
  const sections: ShellSection[] = navForRoles({ owner: isOwner(user), reviewer: isReviewer(user) }).map((s) => ({
    key: s.key,
    label: s.label ? t(s.label) : undefined,
    items: s.items.map((i) => ({
      key: i.key,
      href: i.href,
      label: t(i.label),
      match: i.match,
      tabs: i.tabs?.map((tab) => ({ ...tab, label: t(tab.label) })),
    })),
  }));
  const phoneTabs: ShellPhoneTab[] = PHONE_TABS.map((p) => ({ ...p, label: t(p.label) }));

  const c = await getTranslations("common");
  const format = await getFormatter();
  const deletion = user.deletionScheduledAt ? (
    <DeletionBanner date={format.dateTime(new Date(user.deletionScheduledAt.getTime() + 7 * 86_400_000), { dateStyle: "long" })} />
  ) : null;
  const stats = await topBarStats(user.id, user.timeZone);

  const topBar = (
    <header className="glass sticky top-0 z-30 border-b">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        {c("skipToContent")}
      </a>
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-2 px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-1 lg:hidden">
          <ShellMenuButton />
          <Logo href="/home" compact className="sm:hidden" />
          <Logo href="/home" className="hidden sm:inline-flex" />
        </div>
        <div className="ms-auto flex items-center gap-1 sm:gap-2">
          <TopStats stats={stats} testDate={user.testDate} />
          <CommandPaletteButton className="hidden md:inline-flex" />
          <span className="hidden sm:inline-flex">
            <ThemeOrb signedIn />
          </span>
          <ThemeSync theme={user.theme} />
          <UserMenu name={user.name} email={user.email} isOwner={isOwner(user)} />
        </div>
      </div>
    </header>
  );

  return (
    <AppShell sections={sections} phoneTabs={phoneTabs} topBar={topBar} banner={deletion ?? demo}>
      <PageTransition>{children}</PageTransition>
      <CommandPaletteHost signedIn />
    </AppShell>
  );
}
