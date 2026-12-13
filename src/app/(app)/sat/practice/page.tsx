import { getFormatter, getTranslations } from "next-intl/server";
import { BookOpen, Calculator, CheckCircle2, SlidersHorizontal } from "lucide-react";
import { db } from "@/lib/db";
import { Link, redirect } from "@/i18n/navigation";
import { requireUser } from "@/server/auth/session";
import { getDashboardStats } from "@/server/stats/dashboard";
import { DOMAINS, type SectionKey } from "@/lib/taxonomy";
import { MASTERY, MIN_ANSWERS } from "@/lib/path";
import { Container, PageHeader, Panel, PanelHeader, ViewTabs } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress-ring";
import { PracticeButton } from "@/components/practice/practice-button";

export async function generateMetadata() {
  const t = await getTranslations("practice");
  return { title: t("title") };
}

/**
 * Practice (layout plan §19, "grouped list" template): one section at a time, a mastery summary,
 * then one panel per domain with its skills as rows. Each group and each row has one action.
 * The full drill builder lives on its own page (/sat/practice/custom).
 */
export default async function PracticePage({ searchParams }: { searchParams: Promise<{ skill?: string; section?: string }> }) {
  const user = await requireUser("/sat/practice");
  const sp = await searchParams;
  const t = await getTranslations("practice");
  const tx = await getTranslations("taxonomy");
  const th = await getTranslations("history");
  const format = await getFormatter();

  // Older links ("practise this skill") open the drill builder with the skill picked.
  if (sp.skill) redirect({ href: `/sat/practice/custom?skill=${encodeURIComponent(sp.skill)}`});

  const section: SectionKey = sp.section === "MATH" ? "MATH" : "RW";
  const [stats, open] = await Promise.all([
    getDashboardStats(user.id, user.timeZone),
    db.attempt.findFirst({
      where: { userId: user.id, status: "IN_PROGRESS", kind: { in: ["DRILL", "DAILY", "REVIEW"] } },
      orderBy: { startedAt: "desc" },
      select: { id: true, kind: true, startedAt: true },
    }),
  ]);

  const rows = new Map(stats.bySkill.map((s) => [s.key, s]));
  const isMastered = (k: string) => {
    const r = rows.get(k);
    return !!r && r.total >= MIN_ANSWERS && r.correct / r.total >= MASTERY;
  };
  const domains = DOMAINS.filter((d) => d.section === section);
  const allSkills = domains.flatMap((d) => [...d.skills]);
  const masteredCount = allSkills.filter(isMastered).length;

  const status = (k: string) => {
    const r = rows.get(k);
    if (isMastered(k)) return { mastered: true, text: t("mastered") };
    if (!r || r.total === 0) return { mastered: false, text: t("notStarted") };
    return { mastered: false, text: t("skillProgress", { pct: Math.round((r.correct / r.total) * 100), count: r.total }) };
  };

  return (
    <Container size="narrow">
      <PageHeader
        title={t("title")}
        description={t("intro")}
        actions={
          <>
            <Button asChild variant="ghost">
              <Link href="/sat/question-bank">{t("bank")}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={section === "MATH" ? "/sat/practice/custom?section=MATH" : "/sat/practice/custom?section=RW"}>
                <SlidersHorizontal aria-hidden /> {t("custom")}
              </Link>
            </Button>
          </>
        }
      />

      <ViewTabs
        label={t("section")}
        className="w-full sm:w-auto"
        items={[
          { href: "/sat/practice?section=RW", label: tx("sections.RW"), active: section === "RW", icon: <BookOpen aria-hidden className="size-4" /> },
          { href: "/sat/practice?section=MATH", label: tx("sections.MATH"), active: section === "MATH", icon: <Calculator aria-hidden className="size-4" /> },
        ]}
      />

      {open && (
        <Panel className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="min-w-0">
            <p className="font-medium">{t("inProgress")}</p>
            <p className="text-sm text-muted-foreground">
              {th(`kinds.${open.kind}`)} · {format.dateTime(open.startedAt, { dateStyle: "medium", timeStyle: "short" })}
            </p>
          </div>
          <Button asChild size="sm">
            <a href={`/test/${open.id}`}>{t("resume")}</a>
          </Button>
        </Panel>
      )}

      <Panel className="flex items-center gap-5 px-5 py-5">
        <ProgressRing value={allSkills.length ? masteredCount / allSkills.length : 0} />
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight">{t("mastery")}</h2>
          <p className="text-sm text-muted-foreground">{t("masteryCount", { done: masteredCount, total: allSkills.length })}</p>
          <p className="mt-1 text-xs text-muted-foreground">{t("masteryRule", { min: MIN_ANSWERS, pct: Math.round(MASTERY * 100) })}</p>
        </div>
      </Panel>

      {domains.map((d) => {
        const name = tx(`domains.${d.key as "ALGEBRA"}`);
        const done = d.skills.filter(isMastered).length;
        const headingId = `domain-${d.key}`;
        return (
          <section key={d.key} aria-labelledby={headingId}>
            <Panel className="overflow-hidden">
              <PanelHeader
                id={headingId}
                title={name}
                meta={t("domainMeta", { done, total: d.skills.length })}
                action={<PracticeButton domain={d.key} variant="default" label={t("practiceDomain")} srLabel={t("practiceDomainNamed", { name })} className="w-full sm:w-auto" />}
              />
              <ul className="divide-y divide-border">
                {d.skills.map((k) => {
                  const skill = tx(`skills.${k as "INFERENCES"}`);
                  const s = status(k);
                  return (
                    <li key={k} className="flex items-center justify-between gap-4 px-5 py-4">
                      <div className="min-w-0">
                        <p className="font-medium">{skill}</p>
                        <p className={s.mastered ? "flex items-center gap-1 text-sm text-correct-ink" : "text-sm text-muted-foreground"}>
                          {s.mastered && <CheckCircle2 aria-hidden className="size-4" />}
                          {s.text}
                        </p>
                      </div>
                      <PracticeButton skill={k} label={t("practiceSkill")} srLabel={t("practiceNamed", { name: skill })} className="shrink-0" />
                    </li>
                  );
                })}
              </ul>
            </Panel>
          </section>
        );
      })}
    </Container>
  );
}
