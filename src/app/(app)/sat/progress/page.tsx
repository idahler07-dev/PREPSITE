import { getFormatter, getTranslations } from "next-intl/server";
import { Play } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import { getDashboardStats } from "@/server/stats/dashboard";
import { db } from "@/lib/db";
import { DOMAINS } from "@/lib/taxonomy";
import type { ScoreEstimate } from "@/lib/mock/scoring";
import { Link } from "@/i18n/navigation";
import {
  Container,
  Facts,
  PageHeader,
  Panel,
} from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { TrendChart } from "@/components/learning/trend-chart";
import { DrillSkillMap } from "@/components/learning/practice-skill";
import { DailyChart, PaceChart } from "@/components/learning/analytics-charts";
import { dailyResults, timeByDifficulty } from "@/server/stats/analytics";

export async function generateMetadata() {
  const t = await getTranslations("analytics");
  return { title: t("title") };
}

/** Real SAT timing: RW 32 min / 27 questions, Math 35 min / 22 questions. */
const TARGET_SECONDS = { RW: 71, MATH: 95 } as const;

export default async function AnalyticsPage() {
  const user = await requireUser("/sat/progress");
  const t = await getTranslations("analytics");
  const tx = await getTranslations("taxonomy");
  const format = await getFormatter();
  const [s, mocks, daily, pace] = await Promise.all([
    getDashboardStats(user.id, user.timeZone),
    db.attempt.findMany({
      where: { userId: user.id, kind: "MOCK", status: "COMPLETED" },
      orderBy: { completedAt: "asc" },
      take: 12,
      select: { completedAt: true, scores: true },
    }),
    dailyResults(user.id, user.timeZone),
    timeByDifficulty(user.id),
  ]);

  const header = (
    <PageHeader
      title={t("title")}
      description={t("description")}
      actions={
        s.graded > 0 ? (
          <>
            <Button asChild variant="ghost">
              <Link href="/sat/progress/history">{t("history")}</Link>
            </Button>
            <Button asChild>
              <Link href="/sat/practice">
                <Play aria-hidden /> {t("practice")}
              </Link>
            </Button>
          </>
        ) : null
      }
    />
  );

  if (s.graded === 0)
    return (
      <Container size="wide">
        {header}
        <EmptyState
          pose="think"
          body={t("empty")}
          action={
            <Button asChild>
              <Link href="/sat/practice">{t("emptyCta")}</Link>
            </Button>
          }
        />
      </Container>
    );

  const rows = new Map(s.bySkill.map((r) => [r.key, r]));
  const tiles = DOMAINS.flatMap((d) =>
    d.skills.map((k) => {
      const r = rows.get(k);
      const m = r && r.total > 0 ? r.correct / r.total : null;
      return {
        key: k,
        label: tx(`skills.${k as "INFERENCES"}`),
        mastery: m,
        detail: m == null ? undefined : `${Math.round(m * 100)}%`,
      };
    }),
  );
  const trend = mocks.flatMap((m) => {
    const total = (m.scores as ScoreEstimate | null)?.total;
    return total && m.completedAt
      ? [
          {
            label: format.dateTime(m.completedAt, {
              month: "short",
              day: "numeric",
            }),
            value: total.score,
          },
        ]
      : [];
  });
  const section = (title: string, body: React.ReactNode, hint?: string) => (
    <Panel className="p-5 sm:p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      <div className="mt-5">{body}</div>
    </Panel>
  );

  return (
    <Container size="wide">
      {header}
      <div className="space-y-6">
        <Panel className="p-5 sm:p-6">
          <Facts
            className="sm:grid-cols-2"
            items={[
              {
                label: t("stats.answered"),
                value: <span className="tabular-nums">{s.answered}</span>,
              },
              {
                label: t("stats.accuracy"),
                value: (
                  <span className="tabular-nums">
                    {s.graded
                      ? `${Math.round((s.correct / s.graded) * 100)}%`
                      : "–"}
                  </span>
                ),
              },
            ]}
          />
        </Panel>
        {section(
          t("trend"),
          trend.length >= 2 ? (
            <TrendChart points={trend} label={t("trend")} />
          ) : (
            <p className="text-sm text-muted-foreground">{t("trendEmpty")}</p>
          ),
          t("trendHint"),
        )}
        {section(t("skills"), <DrillSkillMap tiles={tiles} />, t("skillsHint"))}
        <div className="grid gap-6 lg:grid-cols-2">
          {section(
            t("daily.title"),
            <DailyChart data={daily} />,
            t("daily.hint"),
          )}
          {section(
            t("pace.title"),
            <div className="space-y-6">
              {(["RW", "MATH"] as const).map((sec) => (
                <PaceChart
                  key={sec}
                  section={tx(`sections.${sec}`)}
                  rows={pace.filter((p) => p.section === sec)}
                  target={TARGET_SECONDS[sec]}
                />
              ))}
            </div>,
            t("pace.hint"),
          )}
        </div>
      </div>
    </Container>
  );
}
