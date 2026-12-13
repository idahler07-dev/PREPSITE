import { getFormatter, getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { latestDiagnostic, openDiagnostic } from "@/server/attempts/service";
import { estimateRange, weakestSkills, DIAGNOSTIC_SIZE } from "@/lib/practice/diagnostic";
import { Container, PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { DiagnosticStart } from "@/components/practice/diagnostic-start";

export async function generateMetadata() {
  const t = await getTranslations("diagnostic");
  return { title: t("title") };
}

export default async function DiagnosticPage() {
  const user = await requireUser("/sat/diagnostic");
  const t = await getTranslations("diagnostic");
  const tx = await getTranslations("taxonomy");
  const format = await getFormatter();
  const [last, open] = await Promise.all([latestDiagnostic(user.id), openDiagnostic(user.id)]);
  const range = last ? estimateRange(last.answers) : null;
  const weak = last ? weakestSkills(last.answers) : [];
  const correct = last ? last.answers.filter((a) => a.correct).length : 0;
  return (
    <Container size="narrow">
      <PageHeader back={{ href: "/sat/tests", label: t("back") }} title={t("title")} description={t("description", { n: DIAGNOSTIC_SIZE })} />
      {open ? (
        <Button asChild size="lg">
          <Link href={`/test/${open.id}`}>{t("continue")}</Link>
        </Button>
      ) : (
        <DiagnosticStart label={last ? t("again") : t("start")} />
      )}
      {last && range && (
        <section aria-labelledby="diag-result" className="space-y-4 rounded-2xl border p-5">
          <h2 id="diag-result" className="text-lg font-semibold">
            {t("resultTitle", { date: format.dateTime(last.completedAt ?? new Date(), { dateStyle: "medium" }) })}
          </h2>
          <p className="text-sm text-muted-foreground">{t("correct", { n: correct, total: last.answers.length })}</p>
          <dl className="grid gap-3 sm:grid-cols-3">
            {range.total && (
              <div>
                <dt className="text-sm text-muted-foreground">{t("total")}</dt>
                <dd className="text-2xl font-bold">{t("range", { low: range.total.low, high: range.total.high })}</dd>
              </div>
            )}
            {range.rw && (
              <div>
                <dt className="text-sm text-muted-foreground">{t("rw")}</dt>
                <dd className="text-xl font-semibold">{t("range", { low: range.rw.low, high: range.rw.high })}</dd>
              </div>
            )}
            {range.math && (
              <div>
                <dt className="text-sm text-muted-foreground">{t("math")}</dt>
                <dd className="text-xl font-semibold">{t("range", { low: range.math.low, high: range.math.high })}</dd>
              </div>
            )}
          </dl>
          <p className="text-sm text-muted-foreground">{t("rough")}</p>
          <h3 className="font-semibold">{t("weakTitle")}</h3>
          {weak.length === 0 ? (
            <p className="text-sm">{t("noWeak")}</p>
          ) : (
            <ul className="space-y-1">
              {weak.map((w) => (
                <li key={w.skill} className="text-sm">
                  {t("weakRow", { skill: tx(`skills.${w.skill as "INFERENCES"}`), correct: w.correct, total: w.total })}
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href={`/attempts/${last.id}`}>{t("review")}</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/sat/plan">{t("plan")}</Link>
            </Button>
          </div>
        </section>
      )}
    </Container>
  );
}
