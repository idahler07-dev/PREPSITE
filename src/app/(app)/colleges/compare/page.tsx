import { getFormatter, getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/server/auth/session";
import { compareColleges } from "@/server/admissions/colleges";
import { scoreForFit } from "@/server/admissions/score";
import { fitBand } from "@/lib/admissions/fit";
import { ADMISSIONS_LIMITS } from "@/config/admissions";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";

export async function generateMetadata() {
  const t = await getTranslations("adm.compare");
  return { title: t("title") };
}

/** Up to four colleges side by side. */
export default async function ComparePage({ searchParams }: { searchParams: Promise<{ c?: string | string[] }> }) {
  const raw = (await searchParams).c;
  const slugs = (Array.isArray(raw) ? raw : raw ? raw.split(",") : []).map((s) => s.trim()).filter(Boolean);
  const t = await getTranslations("adm.compare");
  const a = await getTranslations("adm");
  const format = await getFormatter();
  const user = await getCurrentUser();
  const score = user ? await scoreForFit(user.id) : null;
  const rows = await compareColleges(slugs);
  const usd = (n: number | null) => (n != null ? format.number(n, { style: "currency", currency: "USD", maximumFractionDigits: 0 }) : "—");
  const pct = (n: number | null) => (n != null ? format.number(n, { style: "percent", maximumFractionDigits: 0 }) : "—");
  const cycle = new Date().getUTCFullYear() + 1;

  const lines: [string, (c: (typeof rows)[number]) => string][] = [
    [t("location"), (c) => [c.city, c.state].filter(Boolean).join(", ")],
    [t("type"), (c) => a(`control.${c.control ?? "UNKNOWN"}`)],
    [a("common.acceptance"), (c) => pct(c.acceptanceRate)],
    [a("common.sat"), (c) => (c.sat25 && c.sat75 ? `${c.sat25}–${c.sat75}` : "—")],
    [t("testPolicy"), (c) => a(`policy.${c.testPolicy}`)],
    [a("common.cost"), (c) => usd(c.costOfAttendance)],
    [t("tuition"), (c) => usd(c.tuitionOutOfState)],
    [t("intlAid"), (c) => a(`intlAidShort.${c.intlAid}`)],
    [t("css"), (c) => (c.cssProfile ? t("yes") : t("no"))],
    [a("common.size"), (c) => (c.undergradSize != null ? format.number(c.undergradSize) : "—")],
    [
      t("deadlines"),
      (c) =>
        c.rounds
          .filter((r) => r.cycleYear >= cycle - 1)
          .map((r) => `${a(`rounds.${r.kind}`)} ${r.deadline ? format.dateTime(r.deadline, { dateStyle: "medium", timeZone: "UTC" }) : t("rolling")}`)
          .join("; ") || "—",
    ],
    [t("majors"), (c) => c.majors.slice(0, 8).join(", ") || "—"],
  ];
  if (user) lines.unshift([t("fit"), (c) => { const f = fitBand({ score, ...c }); return f ? a(`fit.${f}`) : a("fit.unknown"); }]);

  return (
    <Container size="wide">
      <PageHeader title={t("title")} description={t("description", { max: ADMISSIONS_LIMITS.compareMax })} />
      {rows.length === 0 ? (
        <EmptyState title={t("emptyTitle")} body={t("emptyBody")} action={<Link href="/colleges" className="font-semibold text-primary underline">{t("search")}</Link>} />
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[640px] text-sm">
            <caption className="sr-only">{t("title")}</caption>
            <thead>
              <tr className="border-b">
                <th scope="col" className="p-3 text-start">
                  <span className="sr-only">{t("fact")}</span>
                </th>
                {rows.map((c) => (
                  <th key={c.id} scope="col" className="p-3 text-start">
                    <Link href={`/colleges/${c.slug}`} className="hover:underline">
                      {c.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lines.map(([label, get]) => (
                <tr key={label} className="border-b last:border-0">
                  <th scope="row" className="p-3 text-start font-medium text-muted-foreground">
                    {label}
                  </th>
                  {rows.map((c) => (
                    <td key={c.id} className="p-3 align-top">
                      {get(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Container>
  );
}
