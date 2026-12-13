import type { ReactNode } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { DeletionBanner } from "@/components/account/deletion-banner";
import { getCurrentUser, isOwner, isReviewer } from "@/server/auth/session";
import { AppShell, PAGE_COLUMN, type ShellItem } from "@/components/layout/app-shell";
import { navFor, type NavItemDef } from "@/config/navigation";
import { aiAvailable } from "@/server/ai/client";
import { Logo } from "@/components/layout/logo";
import { CommandPaletteButton } from "@/components/layout/command-palette-button";
import { CommandPaletteHost } from "@/components/layout/command-palette-host";
import { ThemeSync } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { PageTransition } from "@/components/motion/page-transition";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CookieNotice } from "@/components/layout/cookie-notice";
import { DemoBanner, showDemoBanner } from "@/components/layout/demo-banner";

/** Signed-in app pages: a sidebar with each item's pages nested under it (desktop, and from ☰ on phones), bottom tabs on phones, and a slim top bar with search and the account menu. */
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

  const c = await getTranslations("common");
  const format = await getFormatter();
  const deletion = user.deletionScheduledAt ? (
    <DeletionBanner date={format.dateTime(new Date(user.deletionScheduledAt.getTime() + 7 * 86_400_000), { dateStyle: "long" })} />
  ) : null;

  const topBar = (
    <header className="glass border-b">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        {c("skipToContent")}
      </a>
      <div className={`flex h-14 items-center gap-2 ${PAGE_COLUMN}`}>
        {/* ps-10 leaves room for the shell's ☰ button on phones and tablets. */}
        <div className="flex items-center ps-10 lg:hidden">
          <Logo href="/home" compact className="sm:hidden" />
          <Logo href="/home" className="hidden sm:inline-flex" />
        </div>
        <div className="ms-auto flex items-center gap-1 sm:gap-2">
          <CommandPaletteButton className="hidden md:inline-flex" />
          <ThemeSync theme={user.theme} />
          <UserMenu name={user.name} email={user.email} isOwner={isOwner(user)} isReviewer={isReviewer(user)} />
        </div>
      </div>
    </header>
  );

  return (
    <AppShell items={items} accountItems={accountItems} topBar={topBar} banner={deletion ?? demo}>
      <PageTransition>{children}</PageTransition>
      <CommandPaletteHost signedIn />
    </AppShell>
  );
}
