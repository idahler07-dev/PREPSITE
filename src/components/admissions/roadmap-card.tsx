import { getFormatter, getTranslations } from "next-intl/server";
import { CheckCircle2, Circle, CircleDot } from "lucide-react";
import { db } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Panel, Section } from "@/components/layout/page-header";
import { cn } from "@/lib/utils";
import { roadmap, ROADMAP_STEPS } from "@/lib/admissions/roadmap";
import { daysBetween } from "@/lib/admissions/deadlines";
import { dayInZone } from "@/lib/stats/streak";
import { scoreForFit } from "@/server/admissions/score";
import { deadlineItems } from "@/server/admissions/deadlines";
import { deadlineLabels } from "@/server/admissions/labels";

const LINKS: Record<(typeof ROADMAP_STEPS)[number], string> = {
  PROFILE: "/settings",
  SAT: "/sat",
  LIST: "/colleges/list",
  ESSAYS: "/essays",
  APPLY: "/applications",
};

/** Home: the five-step road to college beside the next three deadlines. */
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
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Section id="roadmap" title={t("title")}>
        <Panel as="ol" list>
          {steps.map((s, i) => {
            const Icon = s.state === "done" ? CheckCircle2 : s.state === "current" ? CircleDot : Circle;
            return (
              <li key={s.step}>
                <Link
                  href={LINKS[s.step]}
                  aria-current={s.state === "current" ? "step" : undefined}
                  className={cn(
                    "flex min-h-12 items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none",
                    s.state === "current" && "bg-primary-soft/40",
                  )}
                >
                  <Icon aria-hidden className={cn("size-5 shrink-0", s.state === "later" ? "text-muted-foreground" : "text-primary")} />
                  <span className="text-muted-foreground tabular-nums">{i + 1}</span>
                  <span className={cn("flex-1", s.state === "current" ? "font-semibold" : undefined)}>{t(`steps.${s.step}`)}</span>
                  <span className={cn("text-xs font-medium", s.state === "current" ? "text-primary" : "text-muted-foreground")}>{t(`state.${s.state}`)}</span>
                </Link>
              </li>
            );
          })}
        </Panel>
      </Section>
      <Section
        id="next-deadlines"
        title={t("next")}
        action={
          <Link href="/deadlines" className="text-sm font-semibold text-primary hover:underline">
            {t("allDeadlines")}
          </Link>
        }
      >
        {next.length === 0 ? (
          <Panel className="px-4 py-6 text-sm text-muted-foreground">{t("noDeadlines")}</Panel>
        ) : (
          <Panel as="ul" list>
            {next.map((d) => (
              <li key={d.key} className="flex items-center gap-3 px-4 py-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{d.collegeName ? `${d.collegeName}: ${d.title}` : d.title}</p>
                  <p className="text-muted-foreground">{format.dateTime(new Date(`${d.date}T12:00:00Z`), { dateStyle: "medium", timeZone: "UTC" })}</p>
                </div>
                <Badge variant={daysBetween(today, d.date) <= 7 ? "warning" : "soft"}>{t("inDays", { n: daysBetween(today, d.date) })}</Badge>
              </li>
            ))}
          </Panel>
        )}
      </Section>
    </div>
  );
}
