"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, m, useReducedMotion, type Variants } from "motion/react";
import { LiquidGroup } from "@/components/motion/liquid-group";
import { Dialog } from "radix-ui";
import { ChevronDown } from "lucide-react";
import type { NavIcon, NavSectionDef } from "@/config/navigation";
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
  /** Pages inside this item, shown as tabs under the top bar. */
  tabs?: ShellLink[];
}

export interface ShellSection {
  key: NavSectionDef["key"];
  label?: string;
  items: ShellItem[];
}

export interface ShellPhoneTab extends ShellLink {
  /** Active for every page of this section. */
  section?: NavSectionDef["key"];
}

/** The extra paths an item stands for: its own matches and its tabs'. */
function itemPaths(i: ShellItem) {
  return [...(i.match ?? []), ...(i.tabs ?? []).flatMap((t) => [t.href, ...(t.match ?? [])])];
}

const COLLAPSED_KEY = "nav-collapsed";

const MenuContext = createContext<{ open: boolean; setOpen: (open: boolean) => void } | null>(null);

/** The ☰ button in the phone and tablet top bar; opens the full menu. */
export function ShellMenuButton() {
  const t = useTranslations("shell");
  const menu = useContext(MenuContext);
  if (!menu) return null;
  return (
    <m.button
      type="button"
      onClick={() => menu.setOpen(true)}
      whileTap={{ scale: 0.9 }}
      transition={spring.snappy}
      className="-ms-2 flex size-10 items-center justify-center rounded-[var(--radius-input)] text-foreground transition-colors hover:bg-surface-2 focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none lg:hidden"
      aria-label={t("openMenu")}
      aria-haspopup="dialog"
      aria-expanded={menu.open}
    >
      <MenuBars />
    </m.button>
  );
}

const listVariants: Variants = { closed: {}, open: { transition: { staggerChildren: 0.02, delayChildren: 0.06 } } };
const itemVariants: Variants = { closed: { opacity: 0, x: -12 }, open: { opacity: 1, x: 0, transition: spring.soft } };

/**
 * Signed-in app pages. One list of sections (src/config/navigation.ts) drives
 * every menu:
 * - Desktop: a left sidebar with Home, the SAT prep and Admissions groups
 *   (each can be folded), the AI counselor, and the account links at the foot.
 * - Phones and tablets: five tabs at the bottom (Home, SAT, Colleges, Essays,
 *   AI), a row with the pages of the current group under the top bar, and the
 *   ☰ menu with the full grouped list.
 * - Everywhere: a page's own sub-pages (e.g. Progress: Overview, History) show
 *   as tabs under the top bar.
 */
export function AppShell({
  sections,
  phoneTabs,
  topBar,
  banner,
  children,
}: {
  sections: ShellSection[];
  phoneTabs: ShellPhoneTab[];
  topBar: ReactNode;
  banner?: ReactNode;
  children: ReactNode;
}) {
  const t = useTranslations("shell");
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<string[]>([]);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(COLLAPSED_KEY) ?? "[]");
      if (Array.isArray(saved)) setCollapsed(saved.filter((k): k is string => typeof k === "string"));
    } catch {
      // A broken value just means nothing is folded.
    }
  }, []);
  const toggle = (key: string) =>
    setCollapsed((c) => {
      const next = c.includes(key) ? c.filter((k) => k !== key) : [...c, key];
      try {
        localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next));
      } catch {
        // Private mode: folding still works for this visit.
      }
      return next;
    });

  const items = sections.flatMap((s) => s.items);
  const activeHref = activeItemHref(
    pathname,
    items.map((i) => ({ href: i.href, match: itemPaths(i) })),
  );
  const activeItem = items.find((i) => i.href === activeHref) ?? null;
  const activeSection = activeItem ? (sections.find((s) => s.items.includes(activeItem)) ?? null) : null;
  const groupRow = activeSection && (activeSection.key === "sat" || activeSection.key === "admissions") ? activeSection : null;

  const phoneActive =
    phoneTabs.find((p) => p.section && p.section === activeSection?.key)?.href ??
    activeItemHref(
      pathname,
      phoneTabs.filter((p) => !p.section),
    );

  const top = sections.filter((s) => s.key !== "account");
  const account = sections.find((s) => s.key === "account");

  return (
    <MenuContext.Provider value={{ open: menuOpen, setOpen: setMenuOpen }}>
      <div className="relative isolate flex min-h-dvh flex-col">
        <div className="flex flex-1">
          {/* Desktop sidebar */}
          <aside className="sticky top-0 hidden h-dvh w-[240px] shrink-0 flex-col border-e border-border bg-surface lg:flex">
            <div className="px-6 pt-5 pb-4">
              <Logo href="/home" />
            </div>
            <nav aria-label={t("appNavigation")} className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-3 pb-4">
              <div className="flex flex-col gap-4">
                {top.map((s) => {
                  const open = !s.label || !collapsed.includes(s.key) || s === activeSection;
                  const listId = `nav-${s.key}`;
                  return (
                    <div key={s.key}>
                      {s.label && (
                        <button
                          type="button"
                          onClick={() => toggle(s.key)}
                          aria-expanded={open}
                          aria-controls={listId}
                          title={t("toggleSection", { section: s.label })}
                          className="flex h-8 w-full items-center gap-2 rounded-lg px-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
                        >
                          <span className="flex-1 text-start">{s.label}</span>
                          <ChevronDown className={cn("size-3.5 transition-transform", !open && "-rotate-90")} aria-hidden />
                        </button>
                      )}
                      {open && (
                        <ul id={listId} className="flex flex-col gap-0.5">
                          {s.items.map((i) => (
                            <li key={i.href}>
                              <SidebarLink item={i} active={i.href === activeHref} />
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
              {account && (
                <div className="mt-auto border-t border-border pt-3">
                  <p className="px-3 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{account.label}</p>
                  <ul className="flex flex-col gap-0.5">
                    {account.items.map((i) => (
                      <li key={i.href}>
                        <SidebarLink item={i} active={i.href === activeHref} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </nav>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            {banner}
            {topBar}
            {groupRow && <GroupRow section={groupRow} activeHref={activeHref} />}
            {activeItem?.tabs && <PageTabs item={activeItem} pathname={pathname} />}
            <main id="main" className="flex flex-1 flex-col pb-[calc(76px+env(safe-area-inset-bottom))] lg:pb-0">
              {children}
            </main>
          </div>
        </div>

        {/* Phones and tablets: bottom tab bar */}
        <nav aria-label={t("tabBar")} className="glass fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] lg:hidden">
          <LiquidGroup as="ul" activeKey={phoneActive} className="mx-auto grid h-[68px] max-w-[560px] grid-cols-5 px-2" indicatorClassName="rounded-full bg-primary-soft">
            {phoneTabs.map((i) => {
              const Icon = ICONS[i.key];
              const active = i.href === phoneActive;
              return (
                <li key={i.href} className="flex">
                  <Link href={i.href} aria-current={active ? "page" : undefined} className="relative flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none">
                    <span data-liquid-key={i.href} className="relative grid h-8 w-14 place-items-center">
                      <m.span className="relative" animate={active && !reduce ? { y: [0, -3, 0] } : { y: 0 }} transition={{ duration: 0.35 }}>
                        <Icon className={cn("size-[22px]", active ? "text-primary" : "text-muted-foreground")} strokeWidth={active ? 2.5 : 2} aria-hidden />
                      </m.span>
                    </span>
                    <span className={cn("text-[11px] font-bold", active ? "text-primary" : "text-muted-foreground")}>{i.label}</span>
                  </Link>
                </li>
              );
            })}
          </LiquidGroup>
        </nav>

        {/* Phones and tablets: the full grouped menu from ☰ */}
        <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <AnimatePresence>
            {menuOpen && (
              <Dialog.Portal forceMount>
                <Dialog.Overlay asChild forceMount>
                  <m.div className="fixed inset-0 z-50 bg-overlay backdrop-blur-[2px] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} />
                </Dialog.Overlay>
                <Dialog.Content asChild forceMount aria-describedby={undefined}>
                  <m.div
                    className="fixed inset-y-0 start-0 z-50 flex w-[min(20rem,86vw)] flex-col border-e bg-surface pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-lg outline-none lg:hidden"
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
                    <div className="flex h-16 items-center justify-between border-b px-4">
                      <Logo href="/home" />
                      <Dialog.Title className="sr-only">{t("menu")}</Dialog.Title>
                      <Dialog.Close asChild>
                        <m.button
                          type="button"
                          whileTap={{ scale: 0.9 }}
                          transition={spring.snappy}
                          className="flex size-10 items-center justify-center rounded-[var(--radius-input)] text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
                          aria-label={t("closeMenu")}
                        >
                          <MenuBars open />
                        </m.button>
                      </Dialog.Close>
                    </div>
                    <m.nav className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-3 py-4" aria-label={t("menu")} variants={reduce ? undefined : listVariants} initial="closed" animate="open">
                      {sections.map((s) => (
                        <div key={s.key}>
                          {s.label && <p className="px-3 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{s.label}</p>}
                          <ul className="flex flex-col gap-0.5">
                            {s.items.map((i) => {
                              const Icon = ICONS[i.key];
                              const active = i.href === activeHref;
                              return (
                                <m.li key={i.href} variants={reduce ? undefined : itemVariants}>
                                  <Link
                                    href={i.href}
                                    onClick={() => setMenuOpen(false)}
                                    aria-current={active ? "page" : undefined}
                                    className={cn("relative flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors", active ? "bg-primary-soft text-primary" : "text-foreground hover:bg-surface-2")}
                                  >
                                    <Icon className={cn("size-[18px] shrink-0", !active && "text-muted-foreground")} aria-hidden />
                                    {i.label}
                                  </Link>
                                </m.li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </m.nav>
                  </m.div>
                </Dialog.Content>
              </Dialog.Portal>
            )}
          </AnimatePresence>
        </Dialog.Root>
      </div>
    </MenuContext.Provider>
  );
}

function SidebarLink({ item, active }: { item: ShellItem; active: boolean }) {
  const Icon = ICONS[item.key];
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-9 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none",
        active ? "bg-primary-soft font-semibold text-primary" : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      {item.label}
    </Link>
  );
}

/** Phones and tablets: the pages of the current group (SAT prep or Admissions), since the bottom bar has room for five tabs only. */
function GroupRow({ section, activeHref }: { section: ShellSection; activeHref: string | null }) {
  const t = useTranslations("shell");
  return (
    <nav aria-label={t("sectionPages", { section: section.label ?? "" })} className="border-b border-border bg-background/80 lg:hidden">
      <ul className="swipe-row mx-auto flex max-w-[1280px] gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-10">
        {section.items.map((i) => {
          const active = i.href === activeHref;
          return (
            <li key={i.href} className="shrink-0">
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={cn("flex h-8 items-center rounded-full px-3 text-sm font-semibold transition-colors", active ? "bg-primary-soft text-primary" : "text-muted-foreground hover:text-foreground")}
              >
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** A page's own sub-pages: the highlight glides between them like liquid. */
function PageTabs({ item, pathname }: { item: ShellItem; pathname: string }) {
  const t = useTranslations("shell");
  const tabs = item.tabs ?? [];
  // The item's own page also owns its other sub-pages (e.g. a college's page sits under Search).
  const activeHref = activeItemHref(pathname, tabs) ?? (pathMatches(pathname, item.href) ? (tabs[0]?.href ?? null) : null);
  return (
    <div className="border-b border-border bg-background/80">
      <LiquidGroup
        as="nav"
        activeKey={activeHref}
        aria-label={t("pageTabs", { page: item.label })}
        className="swipe-row mx-auto flex max-w-[1280px] gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-10"
        indicatorClassName="rounded-full bg-primary shadow-[0_3px_0_var(--primary-edge)]"
      >
        {tabs.map((i) => {
          const Icon = ICONS[i.key];
          const active = i.href === activeHref;
          return (
            <Link
              key={i.href}
              href={i.href}
              data-liquid-key={i.href}
              aria-current={active ? "page" : undefined}
              className={cn("relative flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-bold transition-colors", active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              <Icon className="relative size-4" aria-hidden />
              <span className="relative">{i.label}</span>
            </Link>
          );
        })}
      </LiquidGroup>
    </div>
  );
}
