import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/server/auth/session";
import { getApplication } from "@/server/admissions/applications";
import { HttpError } from "@/server/http";
import { trackerProgress } from "@/lib/admissions/tracker";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader } from "@/components/layout/page-header";
import { StartEssayButton } from "@/components/admissions/college-buttons";
import { StepRow } from "@/components/admissions/tracker";

export async function generateMetadata() {
  const t = await getTranslations("adm.tracker");
  return { title: t("title") };
}

/** One application: its steps, what the college asks for, its rounds and its essays. */
export default async function ApplicationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUser(`/applications/${slug}`);
  const t = await getTranslations("adm.tracker");
  const a = await getTranslations("adm");
  const format = await getFormatter();
  const entry = await getApplication(user.id, slug).catch((e) => {
    if (e instanceof HttpError && e.status === 404) notFound();
    throw e;
  });
  const essays = await db.essay.findMany({ where: { userId: user.id, collegeId: entry.collegeId }, select: { id: true, title: true, prompt: true, doneAt: true } });
  const started = new Set(essays.map((e) => e.prompt));
  const p = trackerProgress(entry.steps);
  return (
    <Container size="default">
      <PageHeader
        eyebrow={
          <Link href="/applications" className="hover:underline">
            {t("back")}
          </Link>
        }
        title={entry.college.name}
        description={t("summary", { p: format.number(p, { style: "percent" }), status: a(`status.${entry.status}`) })}
        actions={
          <Link href={`/colleges/${slug}`} className="text-sm font-semibold text-primary hover:underline">
            {t("collegePage")}
          </Link>
        }
      />
      <section aria-labelledby="steps" className="space-y-4">
        <h2 id="steps" className="text-lg font-semibold tracking-tight">
          {t("steps")}
        </h2>
        <ul className="divide-y overflow-hidden rounded-2xl border bg-surface">
          {entry.steps.map((s) => (
            <StepRow key={s.id} entryId={entry.id} kind={s.kind} state={s.state} note={s.note} />
          ))}
        </ul>
      </section>
      {entry.college.requirements.length > 0 && (
        <section aria-labelledby="reqs" className="mb-10 space-y-2">
          <h2 id="reqs" className="text-lg font-semibold tracking-tight">
            {t("requirements")}
          </h2>
          <ul className="list-disc ps-6 text-sm">
            {entry.college.requirements.map((r) => (
              <li key={r.id}>
                {a(`requirements.${r.kind as "COMMON_APP"}`)}
                {r.required ? "" : ` (${t("optional")})`}
                {r.detail ? ` · ${r.detail}` : ""}
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="rounds" className="mb-10 space-y-2">
        <h2 id="rounds" className="text-lg font-semibold tracking-tight">
          {t("rounds")}
        </h2>
        {entry.college.rounds.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("noRounds")}</p>
        ) : (
          <ul className="text-sm">
            {entry.college.rounds.map((r) => (
              <li key={r.id} className={entry.round === r.kind ? "font-semibold" : ""}>
                {t("roundLine", { round: a(`rounds.${r.kind}`), year: r.cycleYear, date: r.deadline ? format.dateTime(r.deadline, { dateStyle: "medium", timeZone: "UTC" }) : t("rolling") })}
                {entry.round === r.kind ? ` · ${t("yourRound")}` : ""}
              </li>
            ))}
          </ul>
        )}
        <p className="text-sm text-muted-foreground">{t("roundHint")}</p>
      </section>
      <section aria-labelledby="essays" className="space-y-2">
        <h2 id="essays" className="text-lg font-semibold tracking-tight">
          {t("essays")}
        </h2>
        <ul className="space-y-2 text-sm">
          {essays.map((e) => (
            <li key={e.id}>
              <Link href={`/essays/${e.id}`} className="font-semibold hover:underline">
                {e.title}
              </Link>
              {e.doneAt ? ` · ${t("essayDone")}` : ""}
            </li>
          ))}
          {entry.college.prompts
            .filter((pr) => !started.has(pr.prompt))
            .map((pr) => (
              <li key={pr.id} className="flex flex-wrap items-start justify-between gap-2 rounded-lg border px-4 py-3">
                <span className="min-w-0 flex-1">{pr.prompt}</span>
                <StartEssayButton promptId={pr.id} label={t("startEssay")} />
              </li>
            ))}
        </ul>
      </section>
    </Container>
  );
}
