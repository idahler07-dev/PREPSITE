import { getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { getList, listSizeLimit } from "@/server/admissions/colleges";
import { scoreForFit } from "@/server/admissions/score";
import { balanceHint } from "@/lib/admissions/fit";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { ListEditor, PasteList, type ListRow } from "@/components/admissions/list-editor";
import { AddDialog } from "@/components/layout/add-dialog";

export async function generateMetadata() {
  const t = await getTranslations("adm.list");
  return { title: t("title") };
}

/** My college list: status, round, fit and notes per college, a balance hint, reorder, paste and rank. */
export default async function CollegeListPage() {
  const user = await requireUser("/colleges/list");
  const t = await getTranslations("adm.list");
  const score = await scoreForFit(user.id);
  const [entries, limit] = await Promise.all([getList(user.id, score), listSizeLimit(user.id)]);
  const hint = balanceHint(entries.map((e) => e.fit));
  const cycle = new Date().getUTCFullYear() + 1;
  const rows: ListRow[] = entries.map((e) => ({
    id: e.id,
    collegeId: e.collegeId,
    slug: e.college.slug,
    name: e.college.name,
    fit: e.fit,
    computedFit: e.computedFit,
    fitOverride: e.fitOverride,
    status: e.status,
    round: e.round,
    rounds: [...new Set(e.college.rounds.filter((r) => r.cycleYear >= cycle - 1).map((r) => r.kind as string))],
    rating: e.rating,
    notes: e.notes,
    aidOffered: e.aidOffered,
    netCost: e.netCost,
    stepsDone: e.steps.filter((s) => s.state === "DONE" || s.state === "NOT_NEEDED").length,
    stepsTotal: e.steps.length,
  }));
  const counts = { REACH: 0, MATCH: 0, SAFETY: 0 };
  for (const e of entries) if (e.fit) counts[e.fit]++;

  return (
    <Container>
      <PageHeader
        title={t("title")}
        description={entries.length > 0 ? t("description", { n: entries.length, limit }) : undefined}
        actions={
          <>
            {entries.length >= 2 && (
              <Button asChild variant="ghost">
                <Link href="/colleges/rank">{t("rank")}</Link>
              </Button>
            )}
            <AddDialog label={t("add")} title={t("paste.title")} description={t("paste.label")} variant={entries.length === 0 ? "outline" : "default"}>
              <PasteList />
            </AddDialog>
          </>
        }
      />
      {rows.length === 0 ? (
        <EmptyState
          title={t("emptyTitle")}
          body={t("emptyBody")}
          action={
            <Button asChild>
              <Link href="/colleges/discover">{t("discover")}</Link>
            </Button>
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{t(`hint.${hint}`)}</span> {t("counts", counts)}
            {score == null && <> · {t("noScore")}</>}
          </p>
          <ListEditor rows={rows} />
        </>
      )}
    </Container>
  );
}
