import { getTranslations } from "next-intl/server";
import { ArrowRight, FileText, GraduationCap, ListTodo, Target } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import { scoreForFit } from "@/server/admissions/score";
import { db } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { RoadmapCard } from "@/components/admissions/roadmap-card";
import { Container, PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";

export async function generateMetadata() {
  const t = await getTranslations("adm.home");
  return { title: t("title") };
}

/** Home (dashboard template): four numbers across the top, then the road to college beside the next deadlines. */
export default async function HomePage() {
  const user = await requireUser("/home");
  const t = await getTranslations("adm.home");
  const [listSize, essaysTotal, essaysDone, submitted, score] = await Promise.all([
    db.collegeListEntry.count({ where: { userId: user.id, status: { not: "WITHDRAWN" } } }),
    db.essay.count({ where: { userId: user.id } }),
    db.essay.count({ where: { userId: user.id, doneAt: { not: null } } }),
    db.collegeListEntry.count({ where: { userId: user.id, status: { in: ["SUBMITTED", "ACCEPTED", "WAITLISTED", "DEFERRED", "REJECTED"] } } }),
    scoreForFit(user.id),
  ]);

  const cards: { href: string; icon: LucideIcon; title: string; value: string; action: string }[] = [
    { href: "/colleges/list", icon: GraduationCap, title: t("list.title"), value: t("list.value", { n: listSize }), action: listSize ? t("list.open") : t("list.start") },
    { href: "/essays", icon: FileText, title: t("essays.title"), value: t("essays.value", { done: essaysDone, total: essaysTotal }), action: essaysTotal ? t("essays.open") : t("essays.start") },
    { href: "/applications", icon: ListTodo, title: t("apps.title"), value: t("apps.value", { n: submitted, total: listSize }), action: t("apps.open") },
    {
      href: "/sat",
      icon: Target,
      title: t("sat.title"),
      value: score != null ? t("sat.value", { score }) : t("sat.none"),
      action: t("sat.open"),
    },
  ];

  return (
    <Container size="wide">
      <PageHeader
        title={t("heading")}
        actions={
          <Button asChild>
            <Link href="/colleges">{t("find")}</Link>
          </Button>
        }
      />
      <ul aria-label={t("summary")} className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <li key={c.href}>
            <Link
              href={c.href}
              className="group flex h-full flex-col gap-3 rounded-2xl border bg-surface p-4 transition-colors hover:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none sm:p-5"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <c.icon aria-hidden className="size-4 text-primary" />
                <h2>{c.title}</h2>
              </div>
              <p className="text-lg font-semibold tracking-tight">{c.value}</p>
              <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary">
                {c.action}
                <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {user.applyingUS !== false && <RoadmapCard user={user} />}
    </Container>
  );
}
