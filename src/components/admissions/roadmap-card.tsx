import { getFormatter, getTranslations } from "next-intl/server";
import { CheckCircle2, Circle, CircleDot } from "lucide-react";
import { db } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { roadmap, ROADMAP_STEPS } from "@/lib/admissions/roadmap";
import { daysBetween } from "@/lib/admissions/deadlines";
import { dayInZone } from "@/lib/stats/streak";
import { scoreForFit } from "@/server/admissions/score";
import { deadlineItems } from "@/server/admissions/deadlines";
import { deadlineLabels } from "@/server/admissions/labels";

const LINKS: Record<(typeof ROADMAP_STEPS)[number], string> = {
  PROFILE: "/settings",
  SAT: "/home",
  LIST: "/colleges/list",
  ESSAYS: "/essays",
  APPLY: "/applications",
};

/** Home: the five-step road to college and the next three deadlines. */
export async function RoadmapCard({ user }: { user: { id: string; timeZone: string; onboardedAt: Date | null; targetScore: number | null } }) {
  const t = await getTranslations("adm.roadmap");
  const format = await getFormatter();
  const today = dayInZone(new Date(), user.timeZone);
  const [score, listSize, essaysDone, submitted, items] = await Promise.all([
    scoreForFit(user.id),
    db.collegeListEntry.count({ where: { userId: user.id, status: { not: "WITHDRAWN" } } }),
    db.essay.count({ where: { userId: user.id, doneAt: { not: null } } }),
    db.collegeListEntry.count({ where: { userId: user.id, status: { in: ["SUBMITTED", "ACCEPTED", "WAITLISTED", "DEFERRED", "REJECTED"] } } }),
    deadlineItems(user.id, await deadlineLabels(), { today }),
  ]);
  const steps = roadmap({
    onboarded: !!user.onboardedAt,
    satDone: score != null && user.targetScore != null && score >= user.targetScore,
    listSize,
    essaysDone,
    submitted,
  });
  const next = items.filter((i) => !i.done && daysBetween(today, i.date) >= 0).slice(0, 3);
  return (
    <section aria-labelledby="roadmap-title" className="mb-8 rounded-2xl border bg-surface p-5">
      <h2 id="roadmap-title" className="text-lg font-semibold">
        {t("title")}
      </h2>
      <ol className="mt-3 grid gap-2 sm:grid-cols-5">
        {steps.map((s) => {
          const Icon = s.state === "done" ? CheckCircle2 : s.state === "current" ? CircleDot : Circle;
          return (
            <li key={s.step}>
              <Link href={LINKS[s.step]} className="flex items-center gap-2 rounded-lg p-2 text-sm hover:bg-muted" aria-current={s.state === "current" ? "step" : undefined}>
                <Icon aria-hidden className={s.state === "later" ? "size-4 text-muted-foreground" : "size-4 text-primary"} />
                <span className={s.state === "current" ? "font-semibold" : undefined}>{t(`steps.${s.step}`)}</span>
                <span className="sr-only">{t(`state.${s.state}`)}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <h3 className="mt-4 text-sm font-semibold">{t("next")}</h3>
      {next.length === 0 ? (
        <p className="mt-1 text-sm text-muted-foreground">{t("noDeadlines")}</p>
      ) : (
        <ul className="mt-2 space-y-1">
          {next.map((d) => (
            <li key={d.key} className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium">{d.collegeName ? `${d.collegeName}: ${d.title}` : d.title}</span>
              <span className="text-muted-foreground">{format.dateTime(new Date(`${d.date}T12:00:00Z`), { dateStyle: "medium", timeZone: "UTC" })}</span>
              <Badge variant={daysBetween(today, d.date) <= 7 ? "warning" : "soft"}>{t("inDays", { n: daysBetween(today, d.date) })}</Badge>
            </li>
          ))}
        </ul>
      )}
      <Link href="/deadlines" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
        {t("allDeadlines")}
      </Link>
    </section>
  );
}
