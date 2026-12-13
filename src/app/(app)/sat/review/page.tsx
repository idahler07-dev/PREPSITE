import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/server/auth/session";
import { notebookCounts } from "@/server/review/service";
import { Container, PageHeader, Panel, Section } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { MistakeCauseSelect, RemoveFromNotebook, StartReviewButton } from "@/components/learning/review-actions";
import { recurringMistakes } from "@/lib/srs/patterns";

export async function generateMetadata() {
  const t = await getTranslations("review");
  return { title: t("title") };
}

export default async function ReviewPage() {
  const user = await requireUser("/sat/review");
  const t = await getTranslations("review");
  const tx = await getTranslations("taxonomy");
  const format = await getFormatter();
  const now = new Date();
  const [counts, items, bookmarks, history] = await Promise.all([
    notebookCounts(user.id, now),
    db.reviewItem.findMany({
      where: { userId: user.id, archivedAt: null, question: { status: "PUBLISHED" } },
      orderBy: { dueAt: "asc" },
      take: 100,
      include: { question: { select: { id: true, skill: true } } },
    }),
    db.questionNote.findMany({
      where: { userId: user.id, OR: [{ bookmarked: true }, { note: { not: null } }], question: { status: "PUBLISHED" } },
      orderBy: { updatedAt: "desc" },
      take: 100,
      include: { question: { select: { skill: true } } },
    }),
    db.reviewItem.findMany({
      where: { userId: user.id, archivedAt: null },
      select: {
        reason: true,
        cause: true,
        lapses: true,
        question: { select: { skill: true } },
      },
      take: 1000,
    }),
  ]);
  const patterns = recurringMistakes(
    history.map((h) => ({
      skill: h.question.skill,
      reason: h.reason,
      cause: h.cause,
      lapses: h.lapses,
    })),
  );
  const anyTagged = history.some((h) => h.cause);
  const empty = items.length === 0 && counts.bookmarks === 0;

  return (
    <Container size="default">
      <PageHeader title={t("title")} description={t("subtitle")} />
      {empty ? (
        <EmptyState
          pose="cheer"
          body={t("empty")}
          action={
            <Button asChild>
              <Link href="/sat/practice">{t("emptyCta")}</Link>
            </Button>
          }
        />
      ) : (
        <Panel list>
          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="min-w-0">
              <p className="text-lg font-semibold">{counts.due > 0 ? t("dueTitle", { count: counts.due }) : t("hero.caught")}</p>
              <p className="text-sm text-muted-foreground">{counts.due > 0 ? t("dueHelp", { total: items.length }) : t("hero.caughtBody")}</p>
            </div>
            {counts.due > 0 && <StartReviewButton source="due" disabled={false} label={t("start")} />}
          </div>
          {counts.bookmarks > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <p className="font-semibold">{t("bookmarksTitle", { count: counts.bookmarks })}</p>
                <p className="text-sm text-muted-foreground">{t("bookmarksHelp")}</p>
              </div>
              <StartReviewButton source="bookmarks" disabled={false} label={t("practiceBookmarks")} variant="outline" />
            </div>
          )}
        </Panel>
      )}

      {patterns.length > 0 && (
        <section aria-labelledby="patterns-title" className="rounded-2xl border bg-surface p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="min-w-0 flex-1">
              <h2 id="patterns-title" className="text-lg font-semibold">
                {t("patterns.title")}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("patterns.body")}
              </p>
            </div>
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {patterns.map((p) => (
              <li
                key={p.skill}
                className="flex flex-col gap-2 rounded-xl border bg-background p-4"
              >
                <span className="font-medium">
                  {tx(`skills.${p.skill as "INFERENCES"}`)}
                </span>
                <span className="text-sm text-muted-foreground">
                  {t("patterns.count", { count: p.count })}
                  {p.cause && (
                    <>
                      {" "}
                      ·{" "}
                      {t("patterns.mostly", { cause: t(`causes.${p.cause}`) })}
                    </>
                  )}
                </span>
                <Button
                  asChild
                  size="sm"
                  variant="secondary"
                  className="mt-auto self-start"
                >
                  <Link href={`/sat/practice/custom?skill=${encodeURIComponent(p.skill)}`}>
                    {t("patterns.drill")}
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
          {!anyTagged && (
            <p className="mt-3 text-xs text-muted-foreground">
              {t("patterns.tagHint")}
            </p>
          )}
        </section>
      )}

      {items.length > 0 && (
        <Section id="saved" title={t("notebook")}>
          <Panel as="ul" list>
            {items.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
                <span className="font-medium">{tx(`skills.${i.question.skill as "INFERENCES"}`)}</span>
                <Badge variant="secondary">{t(`reasons.${i.reason as "WRONG"}`)}</Badge>
                {i.reason !== "BOOKMARK" && <MistakeCauseSelect questionId={i.question.id} value={i.cause} />}
                <span className="ms-auto text-muted-foreground">
                  {i.dueAt <= now ? t("dueNow") : t("dueOn", { date: format.dateTime(i.dueAt, { dateStyle: "medium" }) })}
                </span>
                <RemoveFromNotebook questionId={i.question.id} />
              </li>
            ))}
          </Panel>
        </Section>
      )}

      {bookmarks.length > 0 && (
        <Section id="notes" title={t("notes")}>
          <Panel as="ul" list>
            {bookmarks.map((b) => (
              <li key={b.id} className="px-4 py-3 text-sm">
                <span className="font-medium">{tx(`skills.${b.question.skill as "INFERENCES"}`)}</span>
                {b.bookmarked && <Badge className="ms-2">{t("bookmarked")}</Badge>}
                {b.note && <p className="mt-1 whitespace-pre-wrap">{b.note}</p>}
              </li>
            ))}
          </Panel>
        </Section>
      )}
    </Container>
  );
}
