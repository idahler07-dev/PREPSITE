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
  const compare = entries.slice(0, 4).map((e) => `c=${encodeURIComponent(e.college.slug)}`).join("&");

  return (
    <Container>
      <PageHeader
        title={t("title")}
        description={t("description", { n: entries.length, limit })}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/colleges">{t("find")}</Link>
            </Button>
            {entries.length >= 2 && (
              <>
                <Button asChild variant="outline">
                  <Link href="/colleges/rank">{t("rank")}</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={`/colleges/compare?${compare}`}>{t("compare")}</Link>
                </Button>
              </>
            )}
          </>
        }
      />
      <div className="mb-6 rounded-xl border p-4">
        <p className="font-semibold">{t(`hint.${hint}`)}</p>
        <p className="text-sm text-muted-foreground">{t("counts", counts)}</p>
        {score == null && <p className="text-sm text-muted-foreground">{t("noScore")}</p>}
      </div>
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
        <ListEditor rows={rows} />
      )}
      <div className="mt-8">
        <PasteList />
      </div>
    </Container>
  );
}
