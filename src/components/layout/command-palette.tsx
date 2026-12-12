"use client";

import { useEffect, useState } from "react";
import { Command } from "cmdk";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { BookOpen, CreditCard, LayoutDashboard, Library, Monitor, Moon, Search, Sun, Target, Zap } from "lucide-react";
import { navForRoles } from "@/config/navigation";
import { NAV_ICONS } from "@/components/layout/nav-icons";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useRouter } from "@/i18n/navigation";
import { DOMAINS } from "@/lib/taxonomy";
import { useStartDrill } from "@/components/practice/use-start-drill";

const KEY_ESC = "Esc";

/** Ctrl/Cmd + K: jump to any page (grouped like the sidebar), start a drill on any domain, change the theme. */
export function CommandPalette({ signedIn, openOnMount = false }: { signedIn: boolean; openOnMount?: boolean }) {
  const t = useTranslations("command");
  const nav = useTranslations("nav");
  const tx = useTranslations("taxonomy");
  const th = useTranslations("theme");
  const router = useRouter();
  const { setTheme } = useTheme();
  const { launch } = useStartDrill();
  const [open, setOpen] = useState(openOnMount);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-command-palette", onOpen);
    };
  }, []);

  const run = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  // Signed in: every app page, grouped like the sidebar (role-only pages left out).
  const sections = navForRoles({ owner: false, reviewer: false }).map((sec) => ({
    key: sec.key,
    heading: sec.label ? nav(sec.label) : t("pages"),
    pages: sec.items.flatMap((i) => [
      { href: i.href, label: nav(i.label), icon: NAV_ICONS[i.key] },
      ...(i.tabs ?? []).filter((tab) => tab.href !== i.href).map((tab) => ({ href: tab.href, label: nav(tab.label), icon: NAV_ICONS[tab.key] })),
    ]),
  }));
  const publicPages = [
    { href: "/", label: nav("home"), icon: LayoutDashboard },
    { href: "/pricing", label: nav("pricing"), icon: CreditCard },
    { href: "/resources", label: nav("resources"), icon: Library },
    { href: "/faq", label: nav("faq"), icon: BookOpen },
    { href: "/login", label: nav("signIn"), icon: Target },
  ];
  const groups = signedIn
    ? [...sections, { key: "help", heading: nav("resources"), pages: [{ href: "/resources", label: nav("resources"), icon: Library }] }]
    : [{ key: "pages", heading: t("pages"), pages: publicPages }];

  const item = "flex cursor-pointer items-center gap-3 rounded-[var(--radius-input)] px-3 py-2.5 text-sm aria-selected:bg-primary-soft aria-selected:text-foreground [&_svg]:size-4 [&_svg]:text-muted-foreground";
  const group = "px-1 py-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="glass top-[18%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl" showCloseButton={false}>
        <DialogTitle className="sr-only">{t("title")}</DialogTitle>
        <DialogDescription className="sr-only">{t("description")}</DialogDescription>
        <Command label={t("title")} className="flex max-h-[min(70dvh,480px)] flex-col">
          <div className="flex items-center gap-3 border-b px-4">
            <Search className="size-4 text-muted-foreground" aria-hidden />
            <Command.Input placeholder={t("placeholder")} className="h-12 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground" />
            <kbd>{KEY_ESC}</kbd>
          </div>
          <Command.List className="overflow-y-auto p-1">
            <Command.Empty className="px-4 py-8 text-center text-sm text-muted-foreground">{t("empty")}</Command.Empty>
            {groups.map((g) => (
              <Command.Group key={g.key} heading={g.heading} className={group}>
                {g.pages.map((p) => (
                  <Command.Item key={p.href} value={`${g.heading} ${p.label}`} onSelect={run(() => router.push(p.href))} className={item}>
                    <p.icon aria-hidden /> {p.label}
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
            {signedIn && (
              <Command.Group heading={t("drills")} className={group}>
                <Command.Item value={t("drillSection", { section: tx("sections.RW") })} onSelect={run(() => launch({ section: "RW", count: 10 }))} className={item}>
                  <Zap aria-hidden /> {t("drillSection", { section: tx("sections.RW") })}
                </Command.Item>
                <Command.Item value={t("drillSection", { section: tx("sections.MATH") })} onSelect={run(() => launch({ section: "MATH", count: 10 }))} className={item}>
                  <Zap aria-hidden /> {t("drillSection", { section: tx("sections.MATH") })}
                </Command.Item>
                {DOMAINS.map((d) => (
                  <Command.Item key={d.key} value={t("drillDomain", { domain: tx(`domains.${d.key}`) })} onSelect={run(() => launch({ section: d.section, domains: [d.key], count: 10 }))} className={item}>
                    <Target aria-hidden /> {t("drillDomain", { domain: tx(`domains.${d.key}`) })}
                  </Command.Item>
                ))}
              </Command.Group>
            )}
            <Command.Group heading={t("settings")} className={group}>
              <Command.Item value={`${th("label")} ${th("light")}`} onSelect={run(() => setTheme("light"))} className={item}>
                <Sun aria-hidden /> {t("themeTo", { theme: th("light") })}
              </Command.Item>
              <Command.Item value={`${th("label")} ${th("dark")}`} onSelect={run(() => setTheme("dark"))} className={item}>
                <Moon aria-hidden /> {t("themeTo", { theme: th("dark") })}
              </Command.Item>
              <Command.Item value={`${th("label")} ${th("system")}`} onSelect={run(() => setTheme("system"))} className={item}>
                <Monitor aria-hidden /> {t("themeTo", { theme: th("system") })}
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

