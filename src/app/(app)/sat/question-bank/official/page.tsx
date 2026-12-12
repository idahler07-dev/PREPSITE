import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { DOMAINS } from "@/lib/taxonomy";
import { COMBINED_EVIDENCE } from "@/lib/official";
import { requireUser } from "@/server/auth/session";
import { Container, PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { selectClass } from "@/components/admissions/use-action";

const PAGE_SIZE = 50;
const OFFICIAL_BANK_URL = "https://satsuitequestionbank.collegeboard.org/";

const filtersSchema = z.object({
  section: z.enum(["RW", "MATH"]).optional().catch(undefined),
  domain: z.string().max(60).optional().catch(undefined),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(1000).catch(1),
});

export async function generateMetadata() {
  const t = await getTranslations("official");
  return { title: t("title") };
}

/** Index of official SAT Suite Question Bank IDs with their labels. No question text is stored or shown. */
export default async function OfficialIndexPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser("/sat/question-bank/official");
  const t = await getTranslations("official");
  const tx = await getTranslations("taxonomy");
  const te = await getTranslations("enums");
  const f = filtersSchema.parse(await searchParams);
  const where = {
    ...(f.section ? { section: f.section } : {}),
    ...(f.domain && DOMAINS.some((d) => d.key === f.domain) ? { domain: f.domain } : {}),
    ...(f.difficulty ? { difficulty: f.difficulty } : {}),
  };
  const [rows, total] = await Promise.all([
    db.officialQuestionRef.findMany({ where, orderBy: [{ section: "desc" }, { domain: "asc" }, { skill: "asc" }, { id: "asc" }], skip: (f.page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    db.officialQuestionRef.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = (page: number) => {
    const p = new URLSearchParams();
    if (f.section) p.set("section", f.section);
    if (f.domain) p.set("domain", f.domain);
    if (f.difficulty) p.set("difficulty", f.difficulty);
    p.set("page", String(page));
    return `/sat/question-bank/official?${p}`;
  };
  const skillLabel = (s: string) => (s === COMBINED_EVIDENCE ? t("commandOfEvidence") : tx(`skills.${s as "INFERENCES"}`));
  return (
    <Container className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />
      <p className="text-sm">
        {t("howTo")}{" "}
        <a href={OFFICIAL_BANK_URL} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-2">
          {t("openBank")}
        </a>
      </p>
      <form className="flex flex-wrap items-end gap-3" action="/sat/question-bank/official">
        <label className="grid gap-1 text-sm">
          {t("section")}
          <select name="section" defaultValue={f.section ?? ""} className={selectClass}>
            <option value="">{t("all")}</option>
            <option value="RW">{tx("sections.RW")}</option>
            <option value="MATH">{tx("sections.MATH")}</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          {t("domain")}
          <select name="domain" defaultValue={f.domain ?? ""} className={selectClass}>
            <option value="">{t("all")}</option>
            {DOMAINS.map((d) => (
              <option key={d.key} value={d.key}>
                {tx(`domains.${d.key as "ALGEBRA"}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          {t("difficulty")}
          <select name="difficulty" defaultValue={f.difficulty ?? ""} className={selectClass}>
            <option value="">{t("all")}</option>
            {(["EASY", "MEDIUM", "HARD"] as const).map((d) => (
              <option key={d} value={d}>
                {te(`difficulty.${d}`)}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" variant="outline">
          {t("filter")}
        </Button>
      </form>
      <p className="text-sm text-muted-foreground">{t("count", { n: total })}</p>
      {total === 0 ? (
        <p className="text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-surface-2 text-start">
              <tr>
                <th scope="col" className="p-2 text-start">{t("id")}</th>
                <th scope="col" className="p-2 text-start">{t("domain")}</th>
                <th scope="col" className="p-2 text-start">{t("skill")}</th>
                <th scope="col" className="p-2 text-start">{t("difficulty")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="p-2 font-mono">{r.id}</td>
                  <td className="p-2">{tx(`domains.${r.domain as "ALGEBRA"}`)}</td>
                  <td className="p-2">{skillLabel(r.skill)}</td>
                  <td className="p-2">{te(`difficulty.${r.difficulty as "EASY"}`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav aria-label={t("pages")} className="flex items-center gap-3 text-sm">
          {f.page > 1 && <Link href={qs(f.page - 1)}>{t("prev")}</Link>}
          <span>{t("pageOf", { page: f.page, pages })}</span>
          {f.page < pages && <Link href={qs(f.page + 1)}>{t("next")}</Link>}
        </nav>
      )}
    </Container>
  );
}
