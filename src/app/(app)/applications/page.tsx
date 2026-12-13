import { getFormatter, getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { getList } from "@/server/admissions/colleges";
import { listRecommenders } from "@/server/admissions/applications";
import { trackerProgress } from "@/lib/admissions/tracker";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader, Panel, Section } from "@/components/layout/page-header";
import { AddDialog } from "@/components/layout/add-dialog";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { RecommenderForm, Recommenders } from "@/components/admissions/tracker";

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
        <EmptyState
          body={t("empty")}
          action={
            <Button asChild>
              <Link href="/colleges">{t("find")}</Link>
            </Button>
          }
        />
      ) : (
        <Panel as="ul" list>
          {entries.map((e) => {
            const p = trackerProgress(e.steps);
            const done = e.steps.filter((s) => s.state === "DONE" || s.state === "NOT_NEEDED").length;
            return (
              <li key={e.id}>
                <Link
                  href={`/applications/${e.college.slug}`}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3.5 transition-colors hover:bg-surface-2 sm:grid-cols-[minmax(0,1fr)_10rem_7rem_auto]"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{e.college.name}</span>
                    <span className="block text-sm text-muted-foreground">
                      {e.round ? a(`rounds.${e.round as "REGULAR"}`) : t("noRound")} · {a(`status.${e.status}`)}
                    </span>
                  </span>
                  <span className="col-span-2 row-start-2 flex items-center gap-3 sm:col-span-1 sm:row-start-auto">
                    <span className="sr-only">{t("progress", { p: format.number(p, { style: "percent" }) })}</span>
                    <span aria-hidden className="block h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.round(p * 100)}%` }} />
                    </span>
                  </span>
                  <span className="hidden text-sm text-muted-foreground tabular-nums sm:block">{t("stepsCount", { done, total: e.steps.length })}</span>
                  <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
                </Link>
              </li>
            );
          })}
        </Panel>
      )}
      <Section
        id="recs"
        title={t("recs.title")}
        description={t("recs.about")}
        action={
          <AddDialog label={t("recs.addShort")} title={t("recs.add")} variant="outline">
            <RecommenderForm />
          </AddDialog>
        }
      >
        <Recommenders rows={recs.map((r) => ({ id: r.id, name: r.name, role: r.role, subject: r.subject, state: r.state, askedOn: r.askedOn ? r.askedOn.toISOString().slice(0, 10) : null }))} />
      </Section>
    </Container>
  );
}
