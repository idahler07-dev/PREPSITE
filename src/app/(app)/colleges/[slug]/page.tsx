import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/server/auth/session";
import { getCollege } from "@/server/admissions/colleges";
import { scoreForFit } from "@/server/admissions/score";
import { fitBand } from "@/lib/admissions/fit";
import { closingInstant } from "@/lib/admissions/deadlines";
import { formsFor } from "@/lib/admissions/aid";
import { STALE_AFTER_DAYS } from "@/config/admissions";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { ListButton, ReportMistake, StartEssayButton } from "@/components/admissions/college-buttons";
import { CollegeFacts, FitBadge } from "@/components/admissions/college-facts";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const c = await db.college.findFirst({ where: { slug: (await params).slug, published: true }, select: { name: true } });
  return { title: c?.name ?? "" };
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-3 border-t pt-6">
      <h2 id={id} className="text-xl font-bold">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** One college: overview, admissions, cost and aid, deadlines (in college time), requirements, prompts and dated sources. */
export default async function CollegePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getCollege(slug);
  if (!c) notFound();
  const user = await getCurrentUser();
  const t = await getTranslations("adm.college");
  const a = await getTranslations("adm");
  const format = await getFormatter();
  const [score, entry] = user
    ? await Promise.all([scoreForFit(user.id), db.collegeListEntry.findUnique({ where: { userId_collegeId: { userId: user.id, collegeId: c.id } }, select: { id: true } })])
    : [null, null];
  const fit = user ? fitBand({ score, ...c }) : null;
  const stale = !c.checkedAt || Date.now() - c.checkedAt.getTime() > STALE_AFTER_DAYS * 86_400_000;
  const userZone = user?.timeZone ?? "UTC";
  const usd = (n: number | null) => (n != null ? format.number(n, { style: "currency", currency: "USD", maximumFractionDigits: 0 }) : a("common.notListed"));
  const day = (d: Date) => format.dateTime(d, { dateStyle: "medium", timeZone: "UTC" });
  const forms = formsFor([c]);

  return (
    <Container>
      <PageHeader
        eyebrow={[c.city, c.state].filter(Boolean).join(", ")}
        title={c.name}
        description={`${a(`control.${c.control ?? "UNKNOWN"}`)} · ${a(`policy.${c.testPolicy}`)} · ${a(`intlAid.${c.intlAid}`)}`}
        actions={
          <>
            {user && <FitBadge fit={fit} />}
            <ListButton collegeId={c.id} onList={!!entry} signedIn={!!user} next={`/colleges/${c.slug}`} />
            {entry && (
              <Link href={`/applications/${c.slug}`} className="text-sm font-semibold text-primary hover:underline">
                {t("tracker")}
              </Link>
            )}
          </>
        }
      />
      {c.sample && <p className="mb-4 rounded-lg border border-dashed p-3 text-sm">{t("sample")}</p>}
      {stale && <p className="mb-4 rounded-lg border p-3 text-sm">{t("stale")}</p>}

      <div className="space-y-8">
        <Section id="overview" title={t("overview")}>
          <CollegeFacts c={c} />
          {c.website && (
            <p className="text-sm">
              {t("website")}:{" "}
              <a href={c.website} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                {c.website.replace(/^https?:\/\//, "")}
              </a>
            </p>
          )}
          {c.majors.length > 0 && (
            <p className="text-sm">
              <span className="text-muted-foreground">{t("majors")}: </span>
              {c.majors.join(", ")}
            </p>
          )}
          {user && score == null && <p className="text-sm text-muted-foreground">{t("addScore")}</p>}
        </Section>

        <Section id="cost" title={t("costAid")}>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">{t("coa")}</dt>
              <dd className="font-semibold">{usd(c.costOfAttendance)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t("tuition")}</dt>
              <dd className="font-semibold">{usd(c.tuitionOutOfState)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t("intlAid")}</dt>
              <dd className="font-semibold">{a(`intlAid.${c.intlAid}`)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t("aidForms")}</dt>
              <dd className="font-semibold">{forms.map((k) => a(`aidForms.${k}`)).join(", ") || a("common.none")}</dd>
            </div>
          </dl>
          {c.aidNote && <p className="text-sm">{c.aidNote}</p>}
          <p className="text-sm text-muted-foreground">{t("aidDisclaimer")}</p>
        </Section>

        <Section id="deadlines" title={t("deadlines")}>
          {c.rounds.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("noRounds")}</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {c.rounds.map((r) => {
                const close = r.deadline ? closingInstant(r.deadline.toISOString().slice(0, 10), c.timeZone) : null;
                return (
                  <li key={r.id} className="rounded-lg border p-3">
                    <p className="font-semibold">
                      {a(`rounds.${r.kind}`)} · {t("cycle", { year: r.cycleYear })}
                    </p>
                    {r.deadline && close ? (
                      <p>
                        {t("due", { date: day(r.deadline) })}{" "}
                        <span className="text-muted-foreground">
                          {a("common.yourCollegeTime", {
                            time: format.dateTime(close, { timeStyle: "short", timeZone: c.timeZone }),
                            local: format.dateTime(close, { dateStyle: "medium", timeStyle: "short", timeZone: userZone }),
                          })}
                        </span>
                      </p>
                    ) : (
                      <p>{t("noFixedDate")}</p>
                    )}
                    {r.aidDeadline && <p>{t("aidDue", { date: day(r.aidDeadline) })}</p>}
                    {r.decisionBy && <p>{t("decisionBy", { date: day(r.decisionBy) })}</p>}
                    <p className="text-muted-foreground">
                      {r.verifiedAt ? t("verified", { date: day(r.verifiedAt) }) : t("notVerified")}
                      {r.sourceUrl && (
                        <>
                          {" · "}
                          <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                            {t("source")}
                          </a>
                        </>
                      )}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>

        <Section id="requirements" title={t("requirements")}>
          {c.requirements.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("noRequirements")}</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {c.requirements.map((r) => (
                <li key={r.id}>
                  <span className="font-semibold">{a(`requirements.${r.kind}` as "requirements.COMMON_APP")}</span>
                  {r.required ? null : <Badge variant="outline" className="ms-2">{t("optional")}</Badge>}
                  {r.detail && <span className="text-muted-foreground"> · {r.detail}</span>}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section id="prompts" title={t("prompts")}>
          {c.prompts.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("noPrompts")}</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {c.prompts.map((p) => (
                <li key={p.id} className="rounded-lg border p-3">
                  <p>{p.prompt}</p>
                  <p className="mt-1 text-muted-foreground">
                    {t("cycle", { year: p.cycleYear })}
                    {p.wordLimit ? ` · ${t("words", { n: p.wordLimit })}` : ""}
                    {p.required ? "" : ` · ${t("optional")}`}
                  </p>
                  {user && (
                    <div className="mt-2">
                      <StartEssayButton promptId={p.id} label={t("startEssay")} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section id="sources" title={t("sources")}>
          <p className="text-sm text-muted-foreground">{c.checkedAt ? t("checked", { date: day(c.checkedAt) }) : t("neverChecked")}</p>
          <ul className="space-y-1 text-sm">
            {c.sources.map((s) => (
              <li key={s.id}>
                {s.field}:{" "}
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">
                  {s.url.replace(/^https?:\/\//, "").slice(0, 60)}
                </a>{" "}
                <span className="text-muted-foreground">({day(s.retrievedAt)})</span>
              </li>
            ))}
          </ul>
          <ReportMistake collegeId={c.id} />
        </Section>
      </div>
    </Container>
  );
}
