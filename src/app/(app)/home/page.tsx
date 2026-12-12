import { getTranslations } from "next-intl/server";
import { ArrowRight, FileText, GraduationCap, ListTodo, Target } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import { scoreForFit } from "@/server/admissions/score";
import { db } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { RoadmapCard } from "@/components/admissions/roadmap-card";

export async function generateMetadata() {
  const t = await getTranslations("adm.home");
  return { title: t("title") };
}

/** Home: admissions first. The road to college, the next deadlines, and one card per part of the application, SAT prep included. */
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
    <div className="mx-auto w-full max-w-[1100px] px-4 py-6 sm:px-6 lg:py-8">
      <h1 className="mb-6 font-display text-2xl font-extrabold tracking-tight">{t("heading")}</h1>
      {user.applyingUS !== false && <RoadmapCard user={user} />}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <li key={c.href}>
            <Link href={c.href} className="flex h-full flex-col gap-2 rounded-2xl border bg-surface p-5 transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none">
              <c.icon aria-hidden className="size-5 text-primary" />
              <h2 className="font-semibold">{c.title}</h2>
              <p className="text-sm text-muted-foreground">{c.value}</p>
              <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-primary">
                {c.action}
                <ArrowRight aria-hidden className="size-4" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
