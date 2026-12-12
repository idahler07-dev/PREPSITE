import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { feedbackLeft, getEssay } from "@/server/admissions/essays";
import { HttpError } from "@/server/http";
import { essayFeedbackSchema, wordCount } from "@/lib/admissions/essay";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader } from "@/components/layout/page-header";
import { EssayEditor, FeedbackButton, FeedbackView, HumanReview, VersionControls } from "@/components/admissions/essay-editor";

export async function generateMetadata() {
  const t = await getTranslations("adm.essay");
  return { title: t("metaTitle") };
}

/** Essay editor with autosave, word count, named versions, AI feedback (comments only) and human review. */
export default async function EssayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/essays/${id}`);
  const t = await getTranslations("adm.essay");
  const essay = await getEssay(user.id, id).catch((e) => {
    if (e instanceof HttpError && e.status === 404) notFound();
    throw e;
  });
  const left = await feedbackLeft(user.id);
  const latest = essay.feedback[0];
  const parsed = latest ? essayFeedbackSchema.safeParse(latest.feedback) : null;
  const ai = !!(latest?.feedback as { ai?: boolean } | null)?.ai;
  const restores = essay.versions.filter((v) => v.name.startsWith("Before restoring")).length;

  return (
    <Container size="narrow">
      <PageHeader
        eyebrow={
          <Link href="/essays" className="hover:underline">
            {t("back")}
          </Link>
        }
        title={essay.title}
        description={essay.college ? essay.college.name : undefined}
      />
      <EssayEditor
        key={restores}
        essay={{ id: essay.id, title: essay.title, prompt: essay.prompt, wordLimit: essay.wordLimit, content: essay.content, done: !!essay.doneAt, collegeName: essay.college?.name ?? null }}
      />
      <section aria-labelledby="fb" className="mt-10 space-y-3 border-t pt-6">
        <h2 id="fb" className="text-lg font-semibold tracking-tight">
          {t("feedback.title")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("feedback.about")}</p>
        <FeedbackButton essayId={essay.id} used={left.used} limit={left.limit} />
        {parsed?.success && <FeedbackView f={parsed.data} ai={ai} />}
      </section>
      <section aria-labelledby="rv" className="mt-10 space-y-3 border-t pt-6">
        <h2 id="rv" className="text-lg font-semibold tracking-tight">
          {t("review.title")}
        </h2>
        <HumanReview
          essayId={essay.id}
          reviews={essay.reviews.map((r) => ({ id: r.id, state: r.state, requestedAt: r.requestedAt.toISOString(), returnedAt: r.returnedAt?.toISOString() ?? null, comments: r.comments, studentNote: r.studentNote }))}
        />
      </section>
      <section aria-labelledby="vs" className="mt-10 space-y-3 border-t pt-6">
        <h2 id="vs" className="text-lg font-semibold tracking-tight">
          {t("versions.title")}
        </h2>
        <VersionControls essayId={essay.id} versions={essay.versions.map((v) => ({ id: v.id, name: v.name, createdAt: v.createdAt.toISOString(), words: wordCount(v.content) }))} />
      </section>
    </Container>
  );
}
