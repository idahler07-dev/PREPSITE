import { getFormatter, getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/server/auth/session";
import { listEssays, missingPrompts } from "@/server/admissions/essays";
import { wordCount } from "@/lib/admissions/essay";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StartEssayButton } from "@/components/admissions/college-buttons";
import { NewEssayForm } from "@/components/admissions/essay-list";

export async function generateMetadata() {
  const t = await getTranslations("adm.essays");
  return { title: t("title") };
}

/** All essays, prompts from list colleges not started yet, and a new essay form. */
export default async function EssaysPage() {
  const user = await requireUser("/essays");
  const t = await getTranslations("adm.essays");
  const format = await getFormatter();
  const [essays, missing, list] = await Promise.all([
    listEssays(user.id),
    missingPrompts(user.id),
    db.collegeListEntry.findMany({ where: { userId: user.id }, orderBy: { position: "asc" }, select: { college: { select: { id: true, name: true } } } }),
  ]);
  return (
    <Container>
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Button asChild variant="outline">
            <Link href="/essays/brainstorm">{t("brainstorm")}</Link>
          </Button>
        }
      />
      {essays.length === 0 ? (
        <EmptyState body={t("empty")} />
      ) : (
        <ul className="divide-y overflow-hidden rounded-2xl border bg-surface">
          {essays.map((e) => {
            const words = wordCount(e.content);
            const review = e.reviews[0]?.state;
            return (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <Link href={`/essays/${e.id}`} className="font-semibold hover:underline">
                    {e.title}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {[e.college?.name, t(`kind.${e.kind}`), e.wordLimit ? t("wordsOf", { n: words, limit: e.wordLimit }) : t("words", { n: words }), t("edited", { date: format.dateTime(e.updatedAt, { dateStyle: "medium" }) })]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <span className="flex gap-2">
                  {review && review !== "CANCELLED" && <Badge variant="soft">{t(`review.${review}`)}</Badge>}
                  {e.doneAt ? <Badge variant="success">{t("done")}</Badge> : <Badge variant="outline">{t("draft")}</Badge>}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {missing.length > 0 && (
        <section aria-labelledby="missing" className="space-y-4">
          <h2 id="missing" className="text-lg font-semibold tracking-tight">
            {t("missing")}
          </h2>
          <ul className="divide-y overflow-hidden rounded-2xl border bg-surface">
            {missing.map((p) => (
              <li key={p.id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-4 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{p.collegeName}</p>
                  <p className="mt-1 line-clamp-3 max-w-[65ch]">{p.prompt}</p>
                  {p.wordLimit && <p className="text-muted-foreground">{t("limit", { n: p.wordLimit })}</p>}
                </div>
                <StartEssayButton promptId={p.id} label={t("start")} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="new" className="space-y-3">
        <h2 id="new" className="text-lg font-semibold tracking-tight">
          {t("newTitle")}
        </h2>
        <NewEssayForm colleges={list.map((l) => l.college)} />
      </section>
    </Container>
  );
}
