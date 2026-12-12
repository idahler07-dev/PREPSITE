import { getFormatter, getTranslations } from "next-intl/server";
import { ChevronRight } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import { getDashboardStats } from "@/server/stats/dashboard";
import { activityDays } from "@/server/stats/analytics";
import { topBarStats } from "@/server/stats/topbar";
import { notebookCounts } from "@/server/review/service";
import { daysUntil } from "@/lib/goals";
import { buildPath, MASTERY, MIN_ANSWERS } from "@/lib/path";
import { dayInZone } from "@/lib/stats/streak";
import { DOMAINS } from "@/lib/taxonomy";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Container, Facts, PageHeader, Panel, PanelHeader } from "@/components/layout/page-header";
import { ScoreEntry } from "@/components/learning/score-entry";
import { DailyQuestionButton } from "@/components/learning/review-actions";
import { PracticeButton } from "@/components/practice/practice-button";

const DAILY_QUESTIONS = 20;

export async function generateMetadata() {
  const t = await getTranslations("path");
  return { title: t("title") };
}

/**
 * SAT overview (layout plan §19, "grouped list" template): the score in a few facts,
 * then today's three steps and the weakest skills, each row with one action.
 */
export default async function SatOverviewPage({ searchParams }: { searchParams: Promise<{ start?: string }> }) {
  const user = await requireUser("/sat");
  const t = await getTranslations("path");
  const tx = await getTranslations("taxonomy");
  const tc = await getTranslations("coach");
  const format = await getFormatter();
  const { start } = await searchParams;

  const [s, notebook, week, top] = await Promise.all([
    getDashboardStats(user.id, user.timeZone),
    notebookCounts(user.id),
    activityDays(user.id, user.timeZone, 1),
    topBarStats(user.id),
  ]);

  const todayUtc = new Date().toISOString().slice(0, 10);
  const days = user.testDate ? daysUntil(user.testDate) : null;
  const isNew = s.answered === 0 && top.score == null && start !== "1";

  // Past test date: ask how it went first.
  const pastCard = days != null && days < 0 && (
    <Panel className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold tracking-tight">{t("past.title")}</h2>
        <p className="text-sm text-muted-foreground">{t("past.body")}</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <ScoreEntry today={todayUtc} trigger={<Button>{t("past.log")}</Button>} />
        <Link href="/settings" className="text-sm font-semibold text-primary hover:underline">
          {t("past.newDate")}
        </Link>
      </div>
    </Panel>
  );

  if (isNew) {
    return (
      <Container size="narrow">
        <PageHeader title={t("title")} />
        {pastCard}
        <Panel className="space-y-5 p-6 text-center">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight">{t("newUser.title")}</h2>
            <p className="text-muted-foreground">{t("newUser.body")}</p>
          </div>
          <div className="flex flex-col gap-3">
            <Button asChild size="lg">
              <Link href="/sat/tests">{t("newUser.test")}</Link>
            </Button>
            <ScoreEntry today={todayUtc} trigger={<Button size="lg" variant="outline">{t("newUser.have")}</Button>} />
            <Link href="/sat?start=1" className="text-sm font-semibold text-muted-foreground hover:text-foreground">
              {t("newUser.skip")}
            </Link>
          </div>
        </Panel>
      </Container>
    );
  }

  const { current } = buildPath(s.bySkill, notebook.due);
  const nextSkill = current?.kind === "lesson" ? current.key : null;
  const todayLocal = dayInZone(new Date(), user.timeZone);
  const answeredToday = week.find((d) => d.day === todayLocal)?.count ?? 0;
  const allSkills = DOMAINS.flatMap((d) => [...d.skills]);
  const mastered = s.bySkill.filter((r) => r.total >= MIN_ANSWERS && r.correct / r.total >= MASTERY).length;
  const weak = s.weakSkills.slice(0, 3);
  const skillName = (k: string) => tx(`skills.${k as "INFERENCES"}`);

  const rowCls = "flex items-center justify-between gap-4 px-5 py-4";
  const linkButton = (href: string, label: string, sr: string) => (
    <Button asChild variant="outline" size="sm" className="shrink-0">
      <Link href={href}>
        {label}
        <span className="sr-only">{sr}</span>
        <ChevronRight aria-hidden />
      </Link>
    </Button>
  );

  return (
    <Container size="narrow">
      <PageHeader
        title={t("title")}
        description={t("intro")}
        actions={<ScoreEntry today={todayUtc} trigger={<Button variant="outline">{t("addScore")}</Button>} />}
      />
      {pastCard}

      <Panel className="p-5">
        <Facts
          items={[
            { label: t("score"), value: top.score ?? t("noScore") },
            {
              label: t("testDate"),
              value:
                days != null && days >= 0 && user.testDate ? (
                  t("daysLeft", { days, date: format.dateTime(user.testDate, { dateStyle: "medium" }) })
                ) : (
                  <Link href="/settings" className="text-primary hover:underline">
                    {t("setDate")}
                  </Link>
                ),
            },
            { label: t("masteredLabel"), value: t("masteredValue", { done: mastered, total: allSkills.length }) },
            { label: t("today"), value: t("answeredToday", { n: answeredToday, of: DAILY_QUESTIONS }) },
          ]}
        />
      </Panel>

      <section aria-labelledby="sat-today">
        <Panel className="overflow-hidden">
          <PanelHeader id="sat-today" title={t("todayTitle")} meta={t("todayMeta")} />
          <ul className="divide-y divide-border">
            {nextSkill && (
              <li className={rowCls}>
                <div className="min-w-0">
                  <p className="font-medium">{skillName(nextSkill)}</p>
                  <p className="text-sm text-muted-foreground">{t("nextSkill")}</p>
                </div>
                <PracticeButton skill={nextSkill} label={t("practice")} srLabel={t("practiceNamed", { name: skillName(nextSkill) })} className="shrink-0" />
              </li>
            )}
            <li className={rowCls}>
              <div className="min-w-0">
                <p className="font-medium">{t("mistakes")}</p>
                <p className="text-sm text-muted-foreground">{t("mistakesMeta", { count: notebook.due })}</p>
              </div>
              {linkButton("/sat/review", t("review"), t("mistakes"))}
            </li>
            <li className={rowCls}>
              <div className="min-w-0">
                <p className="font-medium">{tc("dailyQuestion")}</p>
                <p className="text-sm text-muted-foreground">{t("dailyMeta")}</p>
              </div>
              <DailyQuestionButton label={t("open")} srLabel={tc("dailyQuestion")} />
            </li>
          </ul>
        </Panel>
      </section>

      {weak.length > 0 && (
        <section aria-labelledby="sat-weak">
          <Panel className="overflow-hidden">
            <PanelHeader id="sat-weak" title={t("weakTitle")} meta={t("weakMeta")} />
            <ul className="divide-y divide-border">
              {weak.map((w) => (
                <li key={w.key} className={rowCls}>
                  <div className="min-w-0">
                    <p className="font-medium">{skillName(w.key)}</p>
                    <p className="text-sm text-muted-foreground">{t("weakRow", { pct: Math.round((w.correct / w.total) * 100), count: w.total })}</p>
                  </div>
                  <PracticeButton skill={w.key} label={t("practice")} srLabel={t("practiceNamed", { name: skillName(w.key) })} className="shrink-0" />
                </li>
              ))}
            </ul>
          </Panel>
        </section>
      )}
    </Container>
  );
}
