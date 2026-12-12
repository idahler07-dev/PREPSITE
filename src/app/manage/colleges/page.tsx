import { getFormatter, getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AddByHand, ImportColleges } from "@/components/admin/college-editor";
import { staleColleges } from "@/server/admissions/admin";
import { requireOwner } from "@/server/auth/session";

export default async function ManageCollegesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireOwner();
  const { q = "" } = await searchParams;
  const t = await getTranslations("adm.manage");
  const format = await getFormatter();
  const query = q.trim();
  const [colleges, total, stale] = await Promise.all([
    db.college.findMany({
      where: query ? { name: { contains: query, mode: "insensitive" } } : undefined,
      orderBy: { name: "asc" },
      take: 100,
      select: { id: true, name: true, state: true, published: true, checkedAt: true, _count: { select: { rounds: true } } },
    }),
    db.college.count(),
    staleColleges(),
  ]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />
      <div className="grid gap-4 lg:grid-cols-2">
        <ImportColleges />
        <AddByHand />
      </div>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold">{t("stale")}</h2>
        {stale.old.length === 0 && stale.noRounds.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("noneStale")}</p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">{t("staleBody")}</p>
            <ul className="flex flex-wrap gap-2">
              {[...new Map([...stale.old, ...stale.noRounds].map((c) => [c.id, c])).values()].slice(0, 60).map((c) => (
                <li key={c.id}>
                  <Link href={`/manage/colleges/${c.id}`} className="text-sm underline underline-offset-2">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      <section className="space-y-3">
        <form className="flex gap-2" action="/manage/colleges">
          <Input name="q" defaultValue={q} aria-label={t("search")} placeholder={t("search")} className="max-w-sm" />
          <Button type="submit" variant="outline">
            {t("searchButton")}
          </Button>
        </form>
        <p className="text-sm text-muted-foreground">{t("count", { n: total })}</p>
        {colleges.length === 0 ? (
          <p className="text-muted-foreground">{t("empty")}</p>
        ) : (
          <ul className="divide-y overflow-hidden rounded-2xl border bg-surface">
            {colleges.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-3 p-3">
                <Link href={`/manage/colleges/${c.id}`} className="font-medium underline-offset-2 hover:underline">
                  {c.name}
                </Link>
                {c.state && <span className="text-sm text-muted-foreground">{c.state}</span>}
                <Badge variant={c.published ? "success" : "secondary"}>{c.published ? t("published") : t("draft")}</Badge>
                <span className="text-sm text-muted-foreground">{t("roundCount", { n: c._count.rounds })}</span>
                <span className="ms-auto text-sm text-muted-foreground">
                  {c.checkedAt ? t("checked", { date: format.dateTime(c.checkedAt, { dateStyle: "medium" }) }) : t("neverChecked")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
