import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/server/auth/session";
import { PAGE_SIZE, searchColleges } from "@/server/admissions/colleges";
import { scoreForFit } from "@/server/admissions/score";
import { parseFilters } from "@/lib/admissions/search";
import { ADMISSIONS_LIMITS } from "@/config/admissions";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { Pagination } from "@/components/admin/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ListButton } from "@/components/admissions/college-buttons";
import { CollegeFacts, FitBadge } from "@/components/admissions/college-facts";
import { selectClass } from "@/components/admissions/use-action";

export async function generateMetadata() {
  const t = await getTranslations("adm.search");
  return { title: t("title") };
}

type Params = Record<string, string | string[] | undefined>;

/** College search: open to everyone. Signed-in students see fit against their score and can add to their list. */
export default async function CollegeSearchPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const f = parseFilters(params);
  const user = await getCurrentUser();
  const t = await getTranslations("adm.search");
  const a = await getTranslations("adm");
  const score = user ? await scoreForFit(user.id) : null;
  const [{ total, rows }, listed] = await Promise.all([
    searchColleges(f, score),
    user ? db.collegeListEntry.findMany({ where: { userId: user.id }, select: { collegeId: true } }) : Promise.resolve([]),
  ]);
  const onList = new Set(listed.map((l) => l.collegeId));
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const select = (name: keyof typeof f, options: [string, string][]) => (
    <div className="grid gap-1.5">
      <Label htmlFor={`f-${name}`}>{t(`filters.${name}` as "filters.state")}</Label>
      <select id={`f-${name}`} name={name} defaultValue={(f[name] as string | undefined) ?? ""} className={selectClass}>
        <option value="">{t("any")}</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <Container>
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          user ? (
            <>
              <Button asChild variant="outline">
                <Link href="/colleges/discover">{t("discover")}</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/colleges/list">{t("myList", { n: onList.size })}</Link>
              </Button>
            </>
          ) : null
        }
      />
      <form method="get" className="mb-8 grid gap-4 rounded-xl border p-4 sm:grid-cols-2 lg:grid-cols-4" aria-label={t("filtersLabel")}>
        <div className="grid gap-1.5 sm:col-span-2">
          <Label htmlFor="f-q">{t("filters.q")}</Label>
          <Input id="f-q" name="q" defaultValue={f.q ?? ""} placeholder={t("qPlaceholder")} />
        </div>
        {select("region", (["NORTHEAST", "MIDWEST", "SOUTH", "WEST"] as const).map((r) => [r, t(`region.${r}`)]))}
        <div className="grid gap-1.5">
          <Label htmlFor="f-state">{t("filters.state")}</Label>
          <Input id="f-state" name="state" defaultValue={f.state ?? ""} maxLength={2} placeholder="CA" />
        </div>
        {select("size", (["SMALL", "MEDIUM", "LARGE"] as const).map((r) => [r, t(`size.${r}`)]))}
        {select("control", (["PUBLIC", "PRIVATE"] as const).map((r) => [r, t(`controlFilter.${r}`)]))}
        {select("admit", (["UNDER15", "15TO30", "30TO60", "OVER60"] as const).map((r) => [r, t(`admit.${r}`)]))}
        {select("policy", (["REQUIRED", "OPTIONAL", "BLIND"] as const).map((r) => [r, a(`policy.${r}`)]))}
        {select("aid", (["ANY", "NEED_BLIND", "NEED_AWARE", "LIMITED"] as const).map((r) => [r, t(`aid.${r}`)]))}
        {select("cost", (["UNDER30", "30TO60", "OVER60"] as const).map((r) => [r, t(`costBand.${r}`)]))}
        <div className="grid gap-1.5">
          <Label htmlFor="f-satMin">{t("filters.satMin")}</Label>
          <Input id="f-satMin" name="satMin" type="number" min={400} max={1600} step={10} defaultValue={f.satMin ?? ""} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="f-satMax">{t("filters.satMax")}</Label>
          <Input id="f-satMax" name="satMax" type="number" min={400} max={1600} step={10} defaultValue={f.satMax ?? ""} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="f-major">{t("filters.major")}</Label>
          <Input id="f-major" name="major" defaultValue={f.major ?? ""} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="f-sort">{t("filters.sort")}</Label>
          <select id="f-sort" name="sort" defaultValue={f.sort} className={selectClass}>
            {(["name", "fit", "acceptance", "cost"] as const).map((s) => (
              <option key={s} value={s}>
                {t(`sort.${s}`)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
          <Button type="submit">{t("apply")}</Button>
          <Button asChild variant="ghost">
            <Link href="/colleges">{t("clear")}</Link>
          </Button>
          {!user && <p className="text-sm text-muted-foreground">{t("signInForFit")}</p>}
          {user && score == null && <p className="text-sm text-muted-foreground">{t("noScoreForFit")}</p>}
        </div>
      </form>

      <p className="mb-4 text-sm text-muted-foreground" role="status">
        {t("count", { n: total })}
      </p>
      {rows.length === 0 ? (
        <EmptyState title={t("emptyTitle")} body={t("emptyBody")} />
      ) : (
        <form method="get" action="/colleges/compare">
          <ul className="grid gap-4">
            {rows.map((c) => (
              <li key={c.id} className="rounded-xl border p-4">
                <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold">
                      <Link href={`/colleges/${c.slug}`} className="hover:underline">
                        {c.name}
                      </Link>
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {[c.city, c.state].filter(Boolean).join(", ")} · {a(`control.${c.control ?? "UNKNOWN"}`)} · {a(`policy.${c.testPolicy}`)} · {a(`intlAid.${c.intlAid}`)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {user && <FitBadge fit={c.fit} />}
                    <label className="flex items-center gap-1.5 text-sm">
                      <input type="checkbox" name="c" value={c.slug} className="size-4" />
                      {t("compare")}
                    </label>
                    <ListButton collegeId={c.id} onList={onList.has(c.id)} signedIn={!!user} next={`/colleges/${c.slug}`} />
                  </div>
                </div>
                <CollegeFacts c={c} />
              </li>
            ))}
          </ul>
          <div className="sticky bottom-20 mt-4 flex justify-end lg:bottom-4">
            <Button type="submit" variant="secondary">
              {t("compareSelected", { max: ADMISSIONS_LIMITS.compareMax })}
            </Button>
          </div>
        </form>
      )}
      <div className="mt-6">
        <Pagination page={f.page} pages={pages} total={total} pageSize={PAGE_SIZE} />
      </div>
    </Container>
  );
}
