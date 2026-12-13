"use client";

import { useEffect, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { m, useReducedMotion } from "motion/react";
import { LiquidGroup } from "@/components/motion/liquid-group";
import type { NavIcon } from "@/config/navigation";
import { NAV_ICONS as ICONS } from "@/components/layout/nav-icons";
import { Link, usePathname } from "@/i18n/navigation";
import { activeItemHref, pathMatches } from "@/lib/nav";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

/** Kept for the old collapse cookie (no longer used by the sidebar). */
export const SIDEBAR_COOKIE = "sidebar";

export interface ShellLink {
  key: NavIcon;
  href: string;
  label: string;
  /** Other paths that count as this link (sub-pages without their own tab). */
  match?: string[];
}

export interface ShellItem extends ShellLink {
  /** Shorter label for the phone tab bar. */
  short?: string;
  /** Pages inside this item, shown as tabs under the top bar. */
  tabs?: ShellLink[];
}

/** The extra paths an item stands for: its own matches and its tabs'. */
function itemPaths(i: ShellItem) {
  return [...(i.match ?? []), ...(i.tabs ?? []).flatMap((t) => [t.href, ...(t.match ?? [])])];
}

/** The one page column every app page shares, so the tabs and the page start at the same left edge. */
export const PAGE_COLUMN = "mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-10";

/**
 * Signed-in app pages. One list (src/config/navigation.ts) drives every menu:
 * - The same few items everywhere: a short left sidebar on desktop, the same
 *   items as tabs at the bottom on phones and tablets. No second menu.
 * - The pages inside an item (e.g. Colleges: Search, My list, Compare) show as
 *   one row of tabs under the top bar, on every screen size.
 * - Account pages (Settings, Plan and payments) open from the avatar menu and
 *   show their own tabs the same way.
 */
export function AppShell({
  items,
  accountItems,
  topBar,
  banner,
  children,
}: {
  /** Sidebar and phone tabs. */
  items: ShellItem[];
  /** Pages opened from the avatar menu; listed so their tabs show. */
  accountItems: ShellItem[];
  topBar: ReactNode;
  banner?: ReactNode;
  children: ReactNode;
}) {
  const t = useTranslations("shell");
  const pathname = usePathname();
  const reduce = useReducedMotion();

  const all = [...items, ...accountItems];
  const activeHref = activeItemHref(
    pathname,
    all.map((i) => ({ href: i.href, match: itemPaths(i) })),
  );
  const activeItem = all.find((i) => i.href === activeHref) ?? null;

  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      <div className="flex flex-1">
        {/* Desktop sidebar: the main items only */}
        <aside className="sticky top-0 hidden h-dvh w-[220px] shrink-0 flex-col border-e border-border bg-surface lg:flex">
          <div className="px-6 pt-5 pb-6">
            <Logo href="/home" />
          </div>
          <nav aria-label={t("appNavigation")} className="flex-1 overflow-y-auto overscroll-contain px-3 pb-4">
            <ul className="flex flex-col gap-1">
              {items.map((i) => (
                <li key={i.href}>
                  <SidebarLink item={i} active={i.href === activeHref} />
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {banner}
          {topBar}
          {activeItem?.tabs && <PageTabs item={activeItem} pathname={pathname} />}
          <main id="main" className="flex flex-1 flex-col pb-[calc(76px+env(safe-area-inset-bottom))] lg:pb-0">
            {children}
          </main>
        </div>
      </div>

      {/* Phones and tablets: the same items as bottom tabs */}
      <nav aria-label={t("tabBar")} className="glass fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] lg:hidden">
        <LiquidGroup
          as="ul"
          activeKey={activeHref}
          className="mx-auto grid h-[68px] max-w-[560px] px-2"
          style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
          indicatorClassName="rounded-full bg-primary-soft"
        >
          {items.map((i) => {
            const Icon = ICONS[i.key];
            const active = i.href === activeHref;
            return (
              <li key={i.href} className="flex">
                <Link
                  href={i.href}
                  aria-current={active ? "page" : undefined}
                  className="relative flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
                >
                  <span data-liquid-key={i.href} className="relative grid h-8 w-14 place-items-center">
                    <m.span className="relative" animate={active && !reduce ? { y: [0, -3, 0] } : { y: 0 }} transition={{ duration: 0.35 }}>
                      <Icon className={cn("size-[22px]", active ? "text-primary" : "text-muted-foreground")} strokeWidth={active ? 2.5 : 2} aria-hidden />
                    </m.span>
                  </span>
                  <span className={cn("text-[11px] font-bold", active ? "text-primary" : "text-muted-foreground")}>{i.short ?? i.label}</span>
                </Link>
              </li>
            );
          })}
        </LiquidGroup>
      </nav>
    </div>
  );
}

function SidebarLink({ item, active }: { item: ShellItem; active: boolean }) {
  const Icon = ICONS[item.key];
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none",
        active ? "bg-primary-soft font-semibold text-primary" : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
      )}
    >
      <Icon className="size-[18px] shrink-0" aria-hidden />
      {item.label}
    </Link>
  );
}

/** The pages inside the current item: one row of tabs, the highlight glides between them. */
function PageTabs({ item, pathname }: { item: ShellItem; pathname: string }) {
  const t = useTranslations("shell");
  const tabs = item.tabs ?? [];
  // The item's own page also owns its other sub-pages (e.g. a college's page sits under Search).
  const activeHref = activeItemHref(pathname, tabs) ?? (pathMatches(pathname, item.href) ? (tabs[0]?.href ?? null) : null);
  // On a phone the row scrolls sideways: bring the current tab into view (e.g. Progress, the last SAT tab).
  useEffect(() => {
    const nav = document.getElementById("page-tabs");
    const el = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !el) return;
    const n = nav.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.right > n.right) nav.scrollLeft += r.right - n.right + 16;
    else if (r.left < n.left) nav.scrollLeft -= n.left - r.left + 16;
  }, [activeHref]);
  return (
    <div className="border-b border-border bg-background/80">
      <LiquidGroup
        as="nav"
        id="page-tabs"
        activeKey={activeHref}
        aria-label={t("pageTabs", { page: item.label })}
        className={cn("swipe-row flex gap-1 overflow-x-auto py-2", PAGE_COLUMN)}
        indicatorClassName="rounded-full bg-primary-soft"
      >
        {tabs.map((i) => {
          const active = i.href === activeHref;
          return (
            <Link
              key={i.href}
              href={i.href}
              data-liquid-key={i.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex h-9 shrink-0 items-center rounded-full px-3.5 text-sm font-semibold transition-colors first:-ms-3.5",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="relative">{i.label}</span>
            </Link>
          );
        })}
      </LiquidGroup>
    </div>
  );
}
