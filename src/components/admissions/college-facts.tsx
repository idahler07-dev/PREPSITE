import { getFormatter, getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import type { Fit } from "@/lib/admissions/fit";

export async function FitBadge({ fit }: { fit: Fit | null }) {
  const t = await getTranslations("adm.fit");
  if (!fit) return <Badge variant="outline">{t("unknown")}</Badge>;
  return <Badge variant={fit === "REACH" ? "warning" : fit === "SAFETY" ? "success" : "soft"}>{t(fit)}</Badge>;
}

/** Acceptance, SAT range, cost and size as a short definition list. */
export async function CollegeFacts({
  c,
}: {
  c: { acceptanceRate: number | null; sat25: number | null; sat75: number | null; costOfAttendance: number | null; undergradSize: number | null };
}) {
  const t = await getTranslations("adm.common");
  const format = await getFormatter();
  const rows: [string, string][] = [
    [t("acceptance"), c.acceptanceRate != null ? format.number(c.acceptanceRate, { style: "percent", maximumFractionDigits: 0 }) : t("notListed")],
    [t("sat"), c.sat25 && c.sat75 ? `${c.sat25}–${c.sat75}` : t("notListed")],
    [t("cost"), c.costOfAttendance != null ? format.number(c.costOfAttendance, { style: "currency", currency: "USD", maximumFractionDigits: 0 }) : t("notListed")],
    [t("size"), c.undergradSize != null ? format.number(c.undergradSize) : t("notListed")],
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="font-semibold tabular-nums">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
