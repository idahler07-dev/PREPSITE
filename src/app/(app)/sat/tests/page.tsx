import { getFormatter, getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/server/auth/session";
import { Link } from "@/i18n/navigation";
import { testStructure } from "@/config/test-structure";
import type { ScoreEstimate } from "@/lib/mock/scoring";
import { Container, PageHeader, Panel, PanelHeader, Section } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { GenerateMockForm, StartMockMenu } from "@/components/mocks/mock-actions";

export async function generateMetadata() {
  const t = await getTranslations("mocks");
  return { title: t("title") };
}

export default async function MocksPage() {
  const user = await requireUser("/sat/tests");
  const t = await getTranslations("mocks");
  const th = await getTranslations("history");
  const tx = await getTranslations("taxonomy");
  const format = await getFormatter();

  const [mocks, open, done] = await Promise.all([
    db.mockTest.findMany({ where: { status: "PUBLISHED", kind: "CURATED" }, orderBy: { publishedAt: "desc" }, select: { id: true, title: true, sections: true } }),
    db.attempt.findMany({
      where: { userId: user.id, status: "IN_PROGRESS", kind: { in: ["MOCK", "SECTION", "MODULE"] } },
      orderBy: { startedAt: "desc" },
      select: { id: true, kind: true, startedAt: true, config: true },
    }),
    db.attempt.findMany({
      where: { userId: user.id, status: "COMPLETED", kind: { in: ["MOCK", "SECTION", "MODULE"] } },
      orderBy: { completedAt: "desc" },
      take: 50,
      select: { id: true, mockTestId: true, kind: true, completedAt: true, scores: true, config: true, correctCount: true, totalCount: true },
    }),
  ]);
  const minutes = (s: "RW" | "MATH") => testStructure.sections.find((x) => x.section === s)!.modules.reduce((sum, m) => sum + m.timeLimitSec, 0) / 60;
  const lastFor = (id: string) => done.find((d) => d.mockTestId === id);
  const scoreText = (a: (typeof done)[number]) => {
    const sc = a.scores as ScoreEstimate | null;
    if (sc?.total) return t("estimatedTotal", { score: sc.total.score });
    if (sc?.sections[0]) return t("estimatedSection", { score: sc.sections[0].score });
    return t("rawScore", { correct: a.correctCount ?? 0, total: a.totalCount ?? 0 });
  };

  return (
    <Container size="narrow">
      <PageHeader title={t("title")} description={t("subtitle", { rw: minutes("RW"), math: minutes("MATH"), breakMin: testStructure.breakSec / 60 })} />

      {open.length > 0 && (
        <Panel as="ul" list aria-label={t("inProgress")}>
          {open.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <p className="font-medium">{String((a.config as { mockTitle?: string }).mockTitle ?? th(`kinds.${a.kind}`))}</p>
                <p className="text-sm text-muted-foreground">
                  {t("inProgress")} · {format.dateTime(a.startedAt, { dateStyle: "medium", timeStyle: "short" })}
                </p>
              </div>
              <Button asChild size="sm">
                <a href={`/test/${a.id}`}>{t("resume")}</a>
              </Button>
            </li>
          ))}
        </Panel>
      )}

      <Panel className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0">
          <p className="font-semibold">{t("diagnosticTitle")}</p>
          <p className="text-sm text-muted-foreground">{t("diagnosticBody")}</p>
        </div>
        <Button asChild variant={done.length > 0 ? "outline" : "default"}>
          <Link href="/sat/diagnostic">{t("diagnosticCta")}</Link>
        </Button>
      </Panel>

      {mocks.length > 0 && (
      <section aria-labelledby="published-tests">
        <Panel className="overflow-hidden">
          <PanelHeader id="published-tests" title={t("published")} meta={t("publishedCount", { count: mocks.length })} />
          <ul className="divide-y divide-border">
              {mocks.map((m) => {
                const last = lastFor(m.id);
                return (
                  <li key={m.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                    <div className="min-w-0">
                      <p className="font-medium">{m.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {m.sections.map((s) => tx(`sections.${s}`)).join(" + ")}
                        {last && (
                          <>
                            {" · "}
                            <Link href={`/attempts/${last.id}`} className="underline-offset-4 hover:underline">
                              {t("lastTaken", { date: format.dateTime(last.completedAt!, { dateStyle: "medium" }) })}, {scoreText(last)}
                            </Link>
                          </>
                        )}
                      </p>
                    </div>
                    <StartMockMenu mockTestId={m.id} sections={m.sections} />
                  </li>
                );
              })}
            </ul>
        </Panel>
      </section>
      )}

      <section aria-labelledby="generate-test">
        <Panel className="overflow-hidden">
          <PanelHeader id="generate-test" title={t("generateTitle")} meta={t("generateShort")} />
          <div className="px-5 py-5">
            <GenerateMockForm quiet={done.length === 0} />
          </div>
        </Panel>
      </section>

      {done.length > 0 && (
        <Section
          id="past-tests"
          title={t("history")}
          action={
            done.length > 5 ? (
              <Link href="/sat/progress/history" className="text-sm font-semibold text-primary hover:underline">
                {t("seeAll")}
              </Link>
            ) : undefined
          }
        >
          <Panel as="ul" list>
            {done.slice(0, 5).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4 text-sm">
                <Link href={`/attempts/${a.id}`} className="font-medium underline-offset-4 hover:underline">
                  {String((a.config as { mockTitle?: string }).mockTitle ?? th(`kinds.${a.kind}`))}
                </Link>
                <span className="text-muted-foreground">
                  {format.dateTime(a.completedAt!, { dateStyle: "medium" })} · {scoreText(a)}
                </span>
              </li>
            ))}
          </Panel>
        </Section>
      )}
      <p className="text-xs text-muted-foreground">{t("estimateNote")}</p>
    </Container>
  );
}
