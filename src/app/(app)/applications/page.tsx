import { getFormatter, getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { getList } from "@/server/admissions/colleges";
import { listRecommenders } from "@/server/admissions/applications";
import { trackerProgress } from "@/lib/admissions/tracker";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { Badge } from "@/components/ui/badge";
import { Recommenders } from "@/components/admissions/tracker";

export async function generateMetadata() {
  const t = await getTranslations("adm.tracker");
  return { title: t("title") };
}

/** Every application's progress, plus recommenders shared across them. */
export default async function ApplicationsPage() {
  const user = await requireUser("/applications");
  const t = await getTranslations("adm.tracker");
  const a = await getTranslations("adm");
  const format = await getFormatter();
  const [entries, recs] = await Promise.all([getList(user.id, null), listRecommenders(user.id)]);
  return (
    <Container>
      <PageHeader title={t("title")} description={t("description")} />
      {entries.length === 0 ? (
        <EmptyState body={t("empty")} action={<Link href="/colleges" className="font-semibold text-primary underline">{t("find")}</Link>} />
      ) : (
        <ul className="divide-y overflow-hidden rounded-2xl border bg-surface">
          {entries.map((e) => {
            const p = trackerProgress(e.steps);
            return (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <Link href={`/applications/${e.college.slug}`} className="font-semibold hover:underline">
                    {e.college.name}
                  </Link>
                  <p className="text-sm text-muted-foreground">{e.round ? a(`rounds.${e.round as "REGULAR"}`) : t("noRound")}</p>
                </div>
                <span className="flex items-center gap-3">
                  <span className="w-28">
                    <span className="sr-only">{t("progress", { p: format.number(p, { style: "percent" }) })}</span>
                    <span aria-hidden className="block h-2 overflow-hidden rounded-full bg-surface-2">
                      <span className="block h-full bg-primary" style={{ width: `${Math.round(p * 100)}%` }} />
                    </span>
                  </span>
                  <Badge variant="outline">{a(`status.${e.status}`)}</Badge>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <section aria-labelledby="recs" className="space-y-3">
        <h2 id="recs" className="text-lg font-semibold tracking-tight">
          {t("recs.title")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("recs.about")}</p>
        <Recommenders rows={recs.map((r) => ({ id: r.id, name: r.name, role: r.role, subject: r.subject, state: r.state, askedOn: r.askedOn ? r.askedOn.toISOString().slice(0, 10) : null }))} />
      </section>
    </Container>
  );
}
