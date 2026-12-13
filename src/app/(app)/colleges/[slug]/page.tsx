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
import { Container, Facts, PageHeader, Panel, Section, Split } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ListButton, ReportMistake, StartEssayButton } from "@/components/admissions/college-buttons";
import { FitBadge } from "@/components/admissions/college-facts";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const c = await db.college.findFirst({ where: { slug: (await params).slug, published: true }, select: { name: true } });
  return { title: c?.name ?? "" };
}

/** One college (detail template): deadlines, requirements, prompts and sources on the left; key numbers, cost and aid in a sticky panel on the right. */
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

  const pct = (n: number | null) => (n != null ? format.number(n, { style: "percent", maximumFractionDigits: 0 }) : a("common.notListed"));
  const facts = [
    { label: a("common.acceptance"), value: pct(c.acceptanceRate) },
    { label: a("common.sat"), value: c.sat25 && c.sat75 ? `${c.sat25}–${c.sat75}` : a("common.notListed") },
    { label: t("coa"), value: usd(c.costOfAttendance) },
    { label: a("common.size"), value: c.undergradSize != null ? format.number(c.undergradSize) : a("common.notListed") },
    { label: t("tuition"), value: usd(c.tuitionOutOfState) },
    { label: t("intlAid"), value: a(`intlAidShort.${c.intlAid}`) },
  ];

  const todayIso = new Date().toISOString().slice(0, 10);
  const sections: [string, string][] = [
    ["deadlines", t("deadlines")],
    ["requirements", t("requirements")],
    ["prompts", t("prompts")],
    ...(c.majors.length > 0 || c.aidNote ? ([["about", t("about")]] as [string, string][]) : []),
    ["sources", t("sources")],
  ];

  const aside = (
    <>
      <Panel className="space-y-5 p-5">
        <Facts items={facts} className="tabular-nums" />
        <div className="space-y-1 border-t pt-4 text-sm">
          <p>
            <span className="text-muted-foreground">{t("aidForms")}: </span>
            {forms.map((k) => a(`aidForms.${k}`)).join(", ") || a("common.none")}
          </p>
          {c.website && (
            <p className="truncate">
              <a href={c.website} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                {c.website.replace(/^https?:\/\//, "")}
              </a>
            </p>
          )}
        </div>
      </Panel>
      {user && score == null && (
        <p className="px-1 text-sm text-muted-foreground">
          {t("addScore")}{" "}
          <Link href="/settings/sat" className="font-medium text-foreground hover:underline">
            {t("addScoreLink")}
          </Link>
        </p>
      )}
    </>
  );

  return (
    <Container>
      <PageHeader
        back={{ href: "/colleges", label: t("back") }}
        eyebrow={[c.city, c.state].filter(Boolean).join(", ")}
        title={
          <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
            {c.name}
            {user && <FitBadge fit={fit} />}
          </span>
        }
        description={`${a(`control.${c.control ?? "UNKNOWN"}`)} · ${a(`policy.${c.testPolicy}`)}`}
        actions={
          <>
            {entry && (
              <Button asChild variant="outline">
                <Link href={`/applications/${c.slug}`}>{t("tracker")}</Link>
              </Button>
            )}
            <ListButton collegeId={c.id} onList={!!entry} signedIn={!!user} next={`/colleges/${c.slug}`} />
          </>
        }
      />
      {(c.sample || stale) && (
        <div className="space-y-2">
          {c.sample && <p className="rounded-xl border border-dashed px-4 py-3 text-sm text-muted-foreground">{t("sample")}</p>}
          {stale && <p className="rounded-xl border px-4 py-3 text-sm text-muted-foreground">{t("stale")}</p>}
        </div>
      )}

      <nav aria-label={t("sectionsLabel")} className="sticky top-14 z-10 overflow-x-auto border-b bg-background/95 backdrop-blur lg:top-0">
        <ul className="-ms-2.5 flex gap-1 text-sm font-medium whitespace-nowrap">
          {sections.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="inline-block border-b-2 border-transparent px-2.5 py-3 text-muted-foreground hover:border-border hover:text-foreground">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Split aside={aside} className="!mt-6 lg:!mt-8">
        <div className="space-y-10">
          <Section id="deadlines" title={t("deadlines")}>
            {c.rounds.length === 0 ? (
              <Panel className="px-4 py-6 text-sm text-muted-foreground">{t("noRounds")}</Panel>
            ) : (
              <Panel as="ul" list className="text-sm">
                {c.rounds.map((r) => {
                  const close = r.deadline ? closingInstant(r.deadline.toISOString().slice(0, 10), c.timeZone) : null;
                  const past = !!r.deadline && r.deadline.toISOString().slice(0, 10) < todayIso;
                  return (
                    <li key={r.id} className={cn("space-y-1 px-4 py-4", past && "text-muted-foreground")}>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <p className="font-semibold">
                          {a(`rounds.${r.kind}`)} · {t("cycle", { year: r.cycleYear })}
                        </p>
                        <p className="flex items-center gap-2 font-medium">
                          {past && <Badge variant="outline">{t("passed")}</Badge>}
                          <span className={past ? "line-through" : undefined}>{r.deadline ? t("due", { date: day(r.deadline) }) : t("noFixedDate")}</span>
                        </p>
                      </div>
                      {r.deadline && close && (
                        <p className="text-muted-foreground">
                          {a("common.yourCollegeTime", {
                            time: format.dateTime(close, { timeStyle: "short", timeZone: c.timeZone }),
                            local: format.dateTime(close, { dateStyle: "medium", timeStyle: "short", timeZone: userZone }),
                          })}
                        </p>
                      )}
                      {(r.aidDeadline || r.decisionBy) && (
                        <p className="text-muted-foreground">
                          {[r.aidDeadline && t("aidDue", { date: day(r.aidDeadline) }), r.decisionBy && t("decisionBy", { date: day(r.decisionBy) })].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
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
              </Panel>
            )}
          </Section>

          <Section id="requirements" title={t("requirements")}>
            {c.requirements.length === 0 ? (
              <Panel className="px-4 py-6 text-sm text-muted-foreground">{t("noRequirements")}</Panel>
            ) : (
              <Panel as="ul" list className="text-sm">
                {c.requirements.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 px-4 py-3">
                    <span className="font-medium">{a(`requirements.${r.kind}` as "requirements.COMMON_APP")}</span>
                    {r.required ? null : <Badge variant="outline">{t("optional")}</Badge>}
                    {r.detail && <span className="w-full text-muted-foreground">{r.detail}</span>}
                  </li>
                ))}
              </Panel>
            )}
          </Section>

          <Section id="prompts" title={t("prompts")}>
            {c.prompts.length === 0 ? (
              <Panel className="px-4 py-6 text-sm text-muted-foreground">{t("noPrompts")}</Panel>
            ) : (
              <Panel as="ul" list className="text-sm">
                {c.prompts.map((p) => (
                  <li key={p.id} className="space-y-2 px-4 py-4">
                    <p className="max-w-[65ch]">{p.prompt}</p>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-muted-foreground">
                        {t("cycle", { year: p.cycleYear })}
                        {p.wordLimit ? ` · ${t("words", { n: p.wordLimit })}` : ""}
                        {p.required ? "" : ` · ${t("optional")}`}
                      </p>
                      {user && <StartEssayButton promptId={p.id} label={t("startEssay")} />}
                    </div>
                  </li>
                ))}
              </Panel>
            )}
          </Section>

          {(c.majors.length > 0 || c.aidNote) && (
            <Section id="about" title={t("about")}>
              <div className="max-w-[65ch] space-y-2 text-sm">
                {c.majors.length > 0 && (
                  <p>
                    <span className="text-muted-foreground">{t("majors")}: </span>
                    {c.majors.join(", ")}
                  </p>
                )}
                {c.aidNote && <p>{c.aidNote}</p>}
                <p className="text-muted-foreground">{t("aidDisclaimer")}</p>
              </div>
            </Section>
          )}

          <Section id="sources" title={t("sources")} description={c.checkedAt ? t("checked", { date: day(c.checkedAt) }) : t("neverChecked")}>
            {c.sources.length > 0 && (
              <ul className="space-y-1 text-sm">
                {c.sources.map((s) => (
                  <li key={s.id} className="truncate">
                    {s.field}:{" "}
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">
                      {s.url.replace(/^https?:\/\//, "").slice(0, 60)}
                    </a>{" "}
                    <span className="text-muted-foreground">({day(s.retrievedAt)})</span>
                  </li>
                ))}
              </ul>
            )}
            <ReportMistake collegeId={c.id} />
          </Section>
        </div>
      </Split>
    </Container>
  );
}
