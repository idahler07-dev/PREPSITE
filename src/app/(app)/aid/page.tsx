import { getFormatter, getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { getAid } from "@/server/admissions/aid";
import { affordability } from "@/lib/admissions/aid";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { AidFormRow, AidProfileForm } from "@/components/admissions/aid-forms";

export async function generateMetadata() {
  const t = await getTranslations("adm.aid");
  return { title: t("title") };
}

/** Aid: what the family can pay, each list college's policy for internationals and cost gap, and the forms checklist. */
export default async function AidPage() {
  const user = await requireUser("/aid");
  const t = await getTranslations("adm.aid");
  const a = await getTranslations("adm");
  const format = await getFormatter();
  const { profile, forms, entries } = await getAid(user.id);
  const usd = (n: number) => format.number(n, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  return (
    <Container>
      <PageHeader title={t("title")} description={t("description")} />
      <section aria-labelledby="profile" className="space-y-4">
        <h2 id="profile" className="text-lg font-semibold tracking-tight">
          {t("profileTitle")}
        </h2>
        <AidProfileForm
          value={profile ? { incomeBand: profile.incomeBand, savingsBand: profile.savingsBand, currency: profile.currency, payer: profile.payer, canPayUsd: profile.canPayUsd, needsAid: profile.needsAid } : null}
        />
      </section>
      <section aria-labelledby="colleges" className="space-y-4">
        <h2 id="colleges" className="text-lg font-semibold tracking-tight">
          {t("collegesTitle")}
        </h2>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("noColleges")}{" "}
            <Link href="/colleges" className="text-primary underline">
              {t("find")}
            </Link>
          </p>
        ) : (
          <ul className="divide-y overflow-hidden rounded-2xl border bg-surface">
            {entries.map((e) => {
              const cost = e.netCost ?? e.college.costOfAttendance;
              const fit = affordability(cost, profile?.canPayUsd);
              return (
                <li key={e.id} className="space-y-1 px-4 py-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/colleges/${e.college.slug}`} className="font-semibold hover:underline">
                      {e.college.name}
                    </Link>
                    <Badge variant={fit.kind === "covered" ? "success" : fit.kind === "gap" ? "warning" : "outline"}>
                      {fit.kind === "gap" ? t("gap", { gap: usd(fit.gap) }) : t(`afford.${fit.kind}`)}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground">
                    {a(`intlAid.${e.college.intlAid}`)}
                    {cost != null ? ` · ${e.netCost != null ? t("netCost", { cost: usd(cost) }) : t("sticker", { cost: usd(cost) })}` : ""}
                    {e.aidOffered != null ? ` · ${t("offered", { aid: usd(e.aidOffered) })}` : ""}
                  </p>
                  {e.college.aidNote && <p>{e.college.aidNote}</p>}
                </li>
              );
            })}
          </ul>
        )}
        <p className="text-sm text-muted-foreground">{t("netHint")}</p>
      </section>
      <section aria-labelledby="forms" className="space-y-3">
        <h2 id="forms" className="text-lg font-semibold tracking-tight">
          {t("formsTitle")}
        </h2>
        <ul className="divide-y overflow-hidden rounded-2xl border bg-surface">
          {forms.map((f) => (
            <AidFormRow key={f.kind} kind={f.kind} state={f.state} dueOn={f.dueOn ? f.dueOn.toISOString().slice(0, 10) : null} label={a(`aidForms.${f.kind as "ISFAA"}`)} />
          ))}
        </ul>
      </section>
    </Container>
  );
}
