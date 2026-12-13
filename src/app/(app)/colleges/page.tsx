import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/server/auth/session";
import { PAGE_SIZE, searchColleges } from "@/server/admissions/colleges";
import { scoreForFit } from "@/server/admissions/score";
import { parseFilters } from "@/lib/admissions/search";
import { ADMISSIONS_LIMITS } from "@/config/admissions";
import { Link } from "@/i18n/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { AutoSubmitForm, CompareForm } from "@/components/admissions/search-controls";
import { Container, PageHeader, Panel } from "@/components/layout/page-header";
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
  const advanced = [f.region, f.state, f.size, f.control, f.admit, f.policy, f.aid, f.cost, f.satMin, f.satMax, f.major];
  const activeCount = advanced.filter((v) => v != null && v !== "").length;
  const moreOpen = activeCount > 0;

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

  const chips: { key: string; label: string }[] = [];
  const chipLabel = (name: string, value: string) => {
    switch (name) {
      case "region": return t(`region.${value}` as "region.WEST");
      case "size": return t(`size.${value}` as "size.SMALL");
      case "control": return t(`controlFilter.${value}` as "controlFilter.PUBLIC");
      case "admit": return t(`admit.${value}` as "admit.UNDER15");
      case "policy": return a(`policy.${value}` as "policy.REQUIRED");
      case "aid": return t(`aid.${value}` as "aid.ANY");
      case "cost": return t(`costBand.${value}` as "costBand.UNDER30");
      case "satMin": return t("chip.satMin", { n: value });
      case "satMax": return t("chip.satMax", { n: value });
      default: return value;
    }
  };
  for (const name of ["q", "region", "state", "size", "control", "admit", "policy", "aid", "cost", "satMin", "satMax", "major"] as const) {
    const v = f[name];
    if (v != null && v !== "") chips.push({ key: name, label: chipLabel(name, String(v)) });
  }
  const without = (key: string) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (k !== key && k !== "page" && typeof v === "string" && v) q.set(k, v);
    const s = q.toString();
    return s ? `/colleges?${s}` : "/colleges";
  };

  return (
    <Container>
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          user ? (
            <Button asChild variant="ghost">
              <Link href="/colleges/discover">{t("discover")}</Link>
            </Button>
          ) : null
        }
      />
      <AutoSubmitForm className="space-y-3" label={t("filtersLabel")}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 basis-64">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="f-q" name="q" type="search" aria-label={t("filters.q")} defaultValue={f.q ?? ""} placeholder={t("qPlaceholder")} className="ps-9" />
          </div>
          <label className="sr-only" htmlFor="f-sort">
            {t("filters.sort")}
          </label>
          <select id="f-sort" name="sort" defaultValue={f.sort} className={`${selectClass} flex-1 sm:flex-none`}>
            {(["name", "fit", "acceptance", "cost"] as const).map((s) => (
              <option key={s} value={s}>
                {t("sortBy", { by: t(`sort.${s}`) })}
              </option>
            ))}
          </select>
          <button type="submit" className="sr-only">
            {t("apply")}
          </button>
        </div>
        <details open={moreOpen} className="group">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
            <SlidersHorizontal aria-hidden className="size-4" />
            {t("moreFilters")}
            {activeCount > 0 && <span className="text-muted-foreground">({activeCount})</span>}
          </summary>
          <div className="mt-3 grid gap-4 rounded-2xl border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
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
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="f-major">{t("filters.major")}</Label>
              <Input id="f-major" name="major" defaultValue={f.major ?? ""} />
            </div>
            <p className="text-sm text-muted-foreground sm:col-span-2 lg:col-span-4">{t("filtersHint")}</p>
          </div>
        </details>
      </AutoSubmitForm>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <p role="status" className="me-1">
            {t("count", { n: total })}
          </p>
          {chips.map((c) => (
            <Link
              key={c.key}
              href={without(c.key)}
              className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-foreground hover:bg-surface-2/70"
              aria-label={t("removeFilter", { filter: c.label })}
            >
              {c.label}
              <X aria-hidden className="size-3" />
            </Link>
          ))}
          {chips.length > 1 && (
            <Link href="/colleges" className="text-xs font-medium hover:text-foreground hover:underline">
              {t("clear")}
            </Link>
          )}
          {!user && <span className="ms-auto text-xs">{t("signInForFit")}</span>}
          {user && score == null && (
            <span className="ms-auto text-xs">
              {t("noScoreForFit")}{" "}
              <Link href="/settings/sat" className="font-medium text-foreground hover:underline">
                {t("addScore")}
              </Link>
            </span>
          )}
        </div>
        {rows.length === 0 ? (
          <EmptyState title={t("emptyTitle")} body={t("emptyBody")} />
        ) : (
          <CompareForm max={ADMISSIONS_LIMITS.compareMax}>
            <Panel as="ul" list>
              {rows.map((c) => (
                <li key={c.id} className="grid gap-3 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_10rem] lg:items-center lg:gap-6">
                  <div className="min-w-0 space-y-3">
                    <div className="space-y-0.5">
                      <h2 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-semibold">
                        <Link href={`/colleges/${c.slug}`} className="hover:underline">
                          {c.name}
                        </Link>
                        {user && <FitBadge fit={c.fit} />}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {[c.city, c.state].filter(Boolean).join(", ")} · {a(`control.${c.control ?? "UNKNOWN"}`)} · {a(`policy.${c.testPolicy}`)}
                      </p>
                    </div>
                    <CollegeFacts c={c} />
                  </div>
                  <div className="flex items-center gap-3 lg:flex-col lg:items-end">
                    <ListButton collegeId={c.id} onList={onList.has(c.id)} signedIn={!!user} next={`/colleges/${c.slug}`} />
                    <label className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <input type="checkbox" name="c" value={c.slug} className="size-4" />
                      {t("compare")}
                    </label>
                  </div>
                </li>
              ))}
            </Panel>
          </CompareForm>
        )}
        <Pagination page={f.page} pages={pages} total={total} pageSize={PAGE_SIZE} />
      </div>
    </Container>
  );
}
