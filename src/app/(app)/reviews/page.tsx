import { getFormatter, getTranslations } from "next-intl/server";
import { requireReviewer } from "@/server/auth/session";
import { reviewQueue } from "@/server/admissions/essays";
import { wordCount } from "@/lib/admissions/essay";
import { Container, PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { ClaimButton, ReturnForm } from "@/components/admissions/review-queue";

export const metadata = { robots: { index: false } };

/** Essay review queue for human reviewers (REVIEWER_EMAILS). Oldest request first. */
export default async function ReviewsPage() {
  const user = await requireReviewer();
  const t = await getTranslations("adm.reviews");
  const format = await getFormatter();
  const queue = await reviewQueue();
  return (
    <Container size="default">
      <PageHeader title={t("title")} description={t("description")} />
      {queue.length === 0 ? (
        <EmptyState body={t("empty")} />
      ) : (
        <ul className="space-y-6">
          {queue.map((r) => (
            <li key={r.id} className="space-y-3 rounded-2xl border bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{r.essay.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {t("asked", { date: format.dateTime(r.requestedAt, { dateStyle: "medium", timeStyle: "short" }) })} · {t("words", { n: wordCount(r.content) })}
                    {r.essay.wordLimit ? ` / ${r.essay.wordLimit}` : ""}
                    {r.reviewer ? ` · ${t("takenBy", { who: r.reviewer.name ?? r.reviewer.email ?? "" })}` : ""}
                  </p>
                </div>
                {r.state === "REQUESTED" && <ClaimButton reviewId={r.id} />}
              </div>
              {r.essay.prompt && <p className="text-sm italic">{r.essay.prompt}</p>}
              {r.studentNote && <p className="text-sm">{t("note", { note: r.studentNote })}</p>}
              <div className="whitespace-pre-wrap rounded-lg bg-surface-2 p-3 font-serif text-sm leading-relaxed">{r.content}</div>
              {r.state === "IN_REVIEW" && r.reviewerId === user.id && <ReturnForm reviewId={r.id} />}
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
