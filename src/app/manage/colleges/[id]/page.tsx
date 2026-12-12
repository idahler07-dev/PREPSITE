import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { DeleteRow, FactsForm, PromptForm, RequirementsForm, RoundForm, SourceForm } from "@/components/admin/college-editor";
import { requireOwner } from "@/server/auth/session";

export default async function ManageCollegePage({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  const college = await db.college.findUnique({
    where: { id },
    include: {
      rounds: { orderBy: [{ cycleYear: "desc" }, { deadline: "asc" }] },
      prompts: { orderBy: [{ cycleYear: "desc" }] },
      requirements: true,
      sources: { orderBy: { retrievedAt: "desc" } },
    },
  });
  if (!college) notFound();
  const t = await getTranslations("adm.manage");
  const a = await getTranslations("adm");
  const format = await getFormatter();
  const date = (d: Date) => format.dateTime(d, { dateStyle: "medium", timeZone: "UTC" });
  const cycleYear = new Date().getUTCFullYear() + 1;
  return (
    <div className="space-y-8">
      <Link href="/manage/colleges" className="text-sm underline underline-offset-2">
        {t("back")}
      </Link>
      <PageHeader
        title={college.name}
        description={college.checkedAt ? t("checked", { date: format.dateTime(college.checkedAt, { dateStyle: "medium" }) }) : t("neverChecked")}
        actions={
          <Link href={`/colleges/${college.slug}`} className="text-sm underline underline-offset-2">
            {t("viewPublic")}
          </Link>
        }
      />
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t("facts.heading")}</h2>
        <FactsForm
          collegeId={college.id}
          value={{
            name: college.name,
            city: college.city,
            state: college.state,
            control: college.control,
            undergradSize: college.undergradSize,
            acceptanceRate: college.acceptanceRate == null ? null : Math.round(college.acceptanceRate * 1000) / 10,
            sat25: college.sat25,
            sat75: college.sat75,
            testPolicy: college.testPolicy,
            intlAid: college.intlAid,
            costOfAttendance: college.costOfAttendance,
            tuitionOutOfState: college.tuitionOutOfState,
            majors: college.majors,
            website: college.website,
            timeZone: college.timeZone,
            aidNote: college.aidNote,
            cssProfile: college.cssProfile,
            published: college.published,
          }}
        />
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t("rounds.heading")}</h2>
        {college.rounds.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("rounds.none")}</p>
        ) : (
          <ul className="divide-y overflow-hidden rounded-2xl border bg-surface">
            {college.rounds.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
                <span className="font-medium">
                  {a(`rounds.${r.kind}` as "rounds.REGULAR")} {r.cycleYear}
                </span>
                <span>{r.deadline ? date(r.deadline) : a("compare.rolling")}</span>
                {r.verifiedAt && <span className="text-muted-foreground">{t("rounds.verified", { date: format.dateTime(r.verifiedAt, { dateStyle: "medium" }) })}</span>}
                {r.sourceUrl && (
                  <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                    {t("rounds.sourceUrl")}
                  </a>
                )}
                <span className="ms-auto">
                  <DeleteRow kind="round" collegeId={college.id} rowId={r.id} label={t("rounds.delete")} />
                </span>
              </li>
            ))}
          </ul>
        )}
        <RoundForm collegeId={college.id} cycleYear={cycleYear} />
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t("prompts.heading")}</h2>
        {college.prompts.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("prompts.none")}</p>
        ) : (
          <ul className="divide-y overflow-hidden rounded-2xl border bg-surface">
            {college.prompts.map((p) => (
              <li key={p.id} className="flex items-start gap-3 p-3 text-sm">
                <div className="flex-1 space-y-1">
                  <p>{p.prompt}</p>
                  <p className="text-muted-foreground">
                    {p.cycleYear}
                    {p.wordLimit ? ` · ${t("prompts.words", { n: p.wordLimit })}` : ""}
                    {p.required ? ` · ${t("prompts.required")}` : ""}
                  </p>
                </div>
                <DeleteRow kind="prompt" collegeId={college.id} rowId={p.id} label={t("prompts.delete")} />
              </li>
            ))}
          </ul>
        )}
        <PromptForm collegeId={college.id} cycleYear={cycleYear} />
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t("requirements.heading")}</h2>
        <RequirementsForm collegeId={college.id} value={college.requirements.map((r) => ({ kind: r.kind, required: r.required, detail: r.detail }))} />
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t("sources.heading")}</h2>
        {college.sources.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("sources.none")}</p>
        ) : (
          <ul className="divide-y overflow-hidden rounded-2xl border bg-surface">
            {college.sources.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
                <span className="font-medium">{s.field}</span>
                <a href={s.url} target="_blank" rel="noreferrer" className="break-all underline underline-offset-2">
                  {s.url}
                </a>
                <span className="text-muted-foreground">{t("sources.retrieved", { date: format.dateTime(s.retrievedAt, { dateStyle: "medium" }) })}</span>
                <span className="ms-auto">
                  <DeleteRow kind="source" collegeId={college.id} rowId={s.id} label={t("sources.delete")} />
                </span>
              </li>
            ))}
          </ul>
        )}
        <SourceForm collegeId={college.id} />
      </section>
    </div>
  );
}
