"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { Dialog } from "radix-ui";
import { ChevronDown } from "lucide-react";
import { LiquidGroup } from "@/components/motion/liquid-group";
import type { NavIcon } from "@/config/navigation";
import { NAV_ICONS as ICONS } from "@/components/layout/nav-icons";
import { Link, usePathname } from "@/i18n/navigation";
import { activeItemHref, pathMatches } from "@/lib/nav";
import { Logo } from "@/components/layout/logo";
import { MenuBars } from "@/components/ui/menu-bars";
import { fade, spring } from "@/lib/motion";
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
  /** Pages inside this item: nested under it in the sidebar (account pages show them as tabs). */
  tabs?: ShellLink[];
}

/** The extra paths an item stands for: its own matches and its tabs'. */
function itemPaths(i: ShellItem) {
  return [...(i.match ?? []), ...(i.tabs ?? []).flatMap((t) => [t.href, ...(t.match ?? [])])];
}

/** The one page column every app page shares, so the tabs and the page start at the same left edge. */
export const PAGE_COLUMN = "mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-10";

/** The ☰ button in the phone and tablet top bar; opens the sidebar as a side panel. */
function MenuButton({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  const t = useTranslations("shell");
  return (
    <button
      type="button"
      onClick={onOpen}
      className="-ms-2 flex size-10 items-center justify-center rounded-[var(--radius-input)] text-foreground transition-colors hover:bg-surface-2 focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
      aria-label={t("openMenu")}
      aria-haspopup="dialog"
      aria-expanded={open}
    >
      <MenuBars />
    </button>
  );
}

/** Which page inside an item is open; the item's own page also owns its other sub-pages (e.g. a college's page sits under Search). */
function activeTabHref(item: ShellItem, pathname: string) {
  const tabs = item.tabs ?? [];
  return activeItemHref(pathname, tabs) ?? (pathMatches(pathname, item.href) ? (tabs[0]?.href ?? null) : null);
}

/**
 * Signed-in app pages. One list (src/config/navigation.ts) drives every menu,
 * the way Stripe, Linear and Vercel do it:
 * - Desktop: a left sidebar with the main items. The open item's pages are
 *   nested under it (Colleges: Search, My list, Compare); the others stay folded
 *   and open with their arrow.
 * - Phones and tablets: the same sidebar from the ☰ button, and the main items
 *   as tabs at the bottom.
 * - Account pages (Settings and its parts) open from the avatar menu and keep a
 *   row of tabs, because they are parts of one page, not places in the app.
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
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setMenuOpen(false), [pathname]);

  const all = [...items, ...accountItems];
  const activeHref = activeItemHref(
    pathname,
    all.map((i) => ({ href: i.href, match: itemPaths(i) })),
  );
  const activeAccount = accountItems.find((i) => i.href === activeHref) ?? null;

  return (
    <>
      <div className="relative isolate flex min-h-dvh flex-col">
        <div className="flex flex-1">
          {/* Desktop sidebar */}
          <aside className="sticky top-0 hidden h-dvh w-[232px] shrink-0 flex-col border-e border-border bg-surface lg:flex">
            <div className="px-6 pt-5 pb-6">
              <Logo href="/home" />
            </div>
            <SideNav items={items} activeHref={activeHref} pathname={pathname} label={t("appNavigation")} className="flex-1 px-3 pb-4" />
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            {banner}
            {/* The top bar comes from the layout; the ☰ button sits over its start, where the layout leaves room. */}
            <div className="sticky top-0 z-30">
              {topBar}
              <div className={cn("pointer-events-none absolute inset-x-0 bottom-0 flex h-14 items-center lg:hidden", PAGE_COLUMN)}>
                <div className="pointer-events-auto">
                  <MenuButton open={menuOpen} onOpen={() => setMenuOpen(true)} />
                </div>
              </div>
            </div>
            {activeAccount?.tabs && <PageTabs item={activeAccount} pathname={pathname} />}
            <main id="main" className="flex flex-1 flex-col pb-[calc(76px+env(safe-area-inset-bottom))] lg:pb-0">
              {children}
            </main>
          </div>
        </div>

        {/* Phones and tablets: the main items as bottom tabs */}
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

        {/* Phones and tablets: the same sidebar from ☰ */}
        <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <AnimatePresence>
            {menuOpen && (
              <Dialog.Portal forceMount>
                <Dialog.Overlay asChild forceMount>
                  <m.div className="fixed inset-0 z-50 bg-overlay backdrop-blur-[2px] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} />
                </Dialog.Overlay>
                <Dialog.Content asChild forceMount aria-describedby={undefined}>
                  <m.div
                    className="fixed inset-y-0 start-0 z-50 flex w-[min(18rem,84vw)] flex-col border-e bg-surface pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-lg outline-none lg:hidden"
                    initial={reduce ? { opacity: 0 } : { x: "-100%" }}
                    animate={reduce ? { opacity: 1 } : { x: 0 }}
                    exit={reduce ? { opacity: 0 } : { x: "-100%" }}
                    transition={reduce ? fade : spring.soft}
                    drag={reduce ? false : "x"}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={{ left: 0.5, right: 0 }}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -80 || info.velocity.x < -500) setMenuOpen(false);
                    }}
                  >
                    <div className="flex h-14 items-center justify-between px-4">
                      <Logo href="/home" />
                      <Dialog.Title className="sr-only">{t("menu")}</Dialog.Title>
                      <Dialog.Close asChild>
                        <button
                          type="button"
                          className="-me-2 flex size-10 items-center justify-center rounded-[var(--radius-input)] text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
                          aria-label={t("closeMenu")}
                        >
                          <MenuBars open />
                        </button>
                      </Dialog.Close>
                    </div>
                    <SideNav items={items} activeHref={activeHref} pathname={pathname} label={t("menu")} className="flex-1 px-3 py-2" onNavigate={() => setMenuOpen(false)} />
                  </m.div>
                </Dialog.Content>
              </Dialog.Portal>
            )}
          </AnimatePresence>
        </Dialog.Root>
      </div>
    </>
  );
}

/** The sidebar list: main items, with the open item's pages nested under it. Other items fold, and open with their arrow. */
function SideNav({
  items,
  activeHref,
  pathname,
  label,
  className,
  onNavigate,
}: {
  items: ShellItem[];
  activeHref: string | null;
  pathname: string;
  label: string;
  className?: string;
  onNavigate?: () => void;
}) {
  const t = useTranslations("shell");
  // Items the student opened with the arrow; the current item is always open.
  const [opened, setOpened] = useState<string[]>([]);
  return (
    <nav aria-label={label} className={cn("overflow-y-auto overscroll-contain", className)}>
      <ul className="flex flex-col gap-1">
        {items.map((i) => {
          const Icon = ICONS[i.key];
          const current = i.href === activeHref;
          const tabs = i.tabs ?? [];
          const open = tabs.length > 0 && (current || opened.includes(i.href));
          const tabHref = current ? activeTabHref(i, pathname) : null;
          const listId = `side-${i.key}`;
          return (
            <li key={i.href}>
              <div className="relative flex items-center">
                <Link
                  href={i.href}
                  onClick={onNavigate}
                  aria-current={current && tabs.length === 0 ? "page" : undefined}
                  className={cn(
                    "flex h-10 flex-1 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none",
                    current && tabs.length === 0 && "bg-primary-soft font-semibold text-primary",
                    current && tabs.length > 0 && "font-semibold text-foreground",
                    !current && "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                  )}
                >
                  <Icon className={cn("size-[18px] shrink-0", current && "text-primary")} aria-hidden />
                  {i.label}
                </Link>
                {tabs.length > 0 && !current && (
                  <button
                    type="button"
                    onClick={() => setOpened((o) => (o.includes(i.href) ? o.filter((h) => h !== i.href) : [...o, i.href]))}
                    aria-expanded={open}
                    aria-controls={listId}
                    aria-label={t("toggleSection", { section: i.label })}
                    className="absolute end-1 flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
                  >
                    <ChevronDown className={cn("size-4 transition-transform", !open && "-rotate-90")} aria-hidden />
                  </button>
                )}
              </div>
              {open && (
                <ul id={listId} aria-label={t("sectionPages", { section: i.label })} className="ms-[1.3rem] mt-0.5 mb-1 flex flex-col gap-0.5 border-s border-border ps-2">
                  {tabs.map((tab) => {
                    const active = tab.href === tabHref;
                    return (
                      <li key={tab.href}>
                        <Link
                          href={tab.href}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex h-9 items-center rounded-lg px-3 text-sm transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none",
                            active ? "bg-primary-soft font-semibold text-primary" : "font-medium text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                          )}
                        >
                          {tab.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The parts of an account page (Settings): one row of tabs, the highlight glides between them. */
function PageTabs({ item, pathname }: { item: ShellItem; pathname: string }) {
  const t = useTranslations("shell");
  const tabs = item.tabs ?? [];
  const activeHref = activeTabHref(item, pathname);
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
