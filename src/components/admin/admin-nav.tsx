"use client";

import { Fragment } from "react";
import { useTranslations } from "next-intl";
import {
  BarChart3,
  LineChart,
  BookOpen,
  Languages,
  CreditCard,
  Ticket,
  ClipboardCheck,
  FileText,
  FileUp,
  GraduationCap,
  MessageSquareWarning,
  Flag,
  Home,
  LayoutDashboard,
  Library,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import { NavLink } from "@/components/layout/nav-link";

type AdminLink = { href: string; label: string; icon: LucideIcon; exact?: boolean; badge?: number };

/** Owner area menu, grouped by job: SAT content, admissions data, students and sales, numbers. */
export function AdminNav({
  counts,
}: {
  counts: { review: number; reports: number };
}) {
  const t = useTranslations("admin.nav");
  const groups: { title?: string; links: AdminLink[] }[] = [
    { links: [{ href: "/manage", label: t("overview"), icon: LayoutDashboard, exact: true }] },
    {
      title: t("groupContent"),
      links: [
        { href: "/manage/questions", label: t("questions"), icon: BookOpen },
        { href: "/manage/review", label: t("review"), icon: ClipboardCheck, badge: counts.review },
        { href: "/manage/reports", label: t("reports"), icon: Flag, badge: counts.reports },
        { href: "/manage/import", label: t("import"), icon: FileUp },
        { href: "/manage/ai-drafts", label: t("aiDrafts"), icon: Sparkles },
        { href: "/manage/sources", label: t("sources"), icon: Library },
        { href: "/manage/mocks", label: t("mocks"), icon: FileText },
        { href: "/manage/vocab", label: t("vocab"), icon: Languages },
      ],
    },
    {
      title: t("groupAdmissions"),
      links: [
        { href: "/manage/colleges", label: t("colleges"), icon: GraduationCap },
        { href: "/manage/college-reports", label: t("collegeReports"), icon: MessageSquareWarning },
      ],
    },
    {
      title: t("groupPeople"),
      links: [
        { href: "/manage/users", label: t("users"), icon: Users },
        { href: "/manage/orders", label: t("orders"), icon: CreditCard },
        { href: "/manage/promos", label: t("promos"), icon: Ticket },
      ],
    },
    {
      title: t("groupInsights"),
      links: [
        { href: "/manage/analytics", label: t("analytics"), icon: LineChart },
        { href: "/manage/ai-usage", label: t("aiUsage"), icon: BarChart3 },
      ],
    },
  ];
  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col" aria-label={t("overview")}>
      {groups.map((g, gi) => (
        <Fragment key={gi}>
          {g.title && <p className="hidden px-3 pt-4 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase md:block">{g.title}</p>}
          {g.links.map(({ href, label, icon: Icon, exact, badge }) => (
            <NavLink key={href} href={href} exact={exact} className="flex shrink-0 items-center gap-2">
              <Icon className="size-4" aria-hidden />
              <span className="flex-1">{label}</span>
              {!!badge && <span className="rounded-full bg-primary px-2 text-xs text-primary-foreground">{badge}</span>}
            </NavLink>
          ))}
        </Fragment>
      ))}
      <NavLink href="/home" className="flex shrink-0 items-center gap-2 md:mt-4">
        <Home className="size-4" aria-hidden />
        {t("backToSite")}
      </NavLink>
    </nav>
  );
}
