import { getFormatter, getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { getAid } from "@/server/admissions/aid";
import { affordability } from "@/lib/admissions/aid";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader, Panel, Section } from "@/components/layout/page-header";
import { AddDialog } from "@/components/layout/add-dialog";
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
  const profileValue = profile
    ? { incomeBand: profile.incomeBand, savingsBand: profile.savingsBand, currency: profile.currency, payer: profile.payer, canPayUsd: profile.canPayUsd, needsAid: profile.needsAid }
    : null;
  return (
    <Container>
      <PageHeader title={t("title")} description={t("description")} />
      <Panel className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0 space-y-0.5">
          <p className="text-sm text-muted-foreground">{t("profileTitle")}</p>
          <p className="text-lg font-semibold">
            {profile?.canPayUsd != null ? t("canPayValue", { amount: usd(profile.canPayUsd) }) : t("noBudget")}
          </p>
          {profile?.needsAid && <p className="text-sm text-muted-foreground">{t("profile.needsAid")}</p>}
        </div>
        <AddDialog
          label={profile ? t("editBudget") : t("addBudget")}
          title={t("profileTitle")}
          description={t("profile.private")}
          variant={profile ? "outline" : "default"}
          icon={!profile}
        >
          <AidProfileForm value={profileValue} />
        </AddDialog>
      </Panel>
      <Section id="colleges" title={t("collegesTitle")} description={entries.length > 0 ? t("netHint") : undefined}>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("noColleges")}{" "}
            <Link href="/colleges" className="text-primary underline">
              {t("find")}
            </Link>
          </p>
        ) : (
          <Panel as="ul" list>
            {entries.map((e) => {
              const cost = e.netCost ?? e.college.costOfAttendance;
              const fit = affordability(cost, profile?.canPayUsd);
              return (
                <li key={e.id} className="space-y-1 px-4 py-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/colleges/${e.college.slug}`} className="font-semibold hover:underline">
                      {e.college.name}
                    </Link>
                    {fit.kind !== "unknown" && (
                      <Badge variant={fit.kind === "covered" ? "success" : "warning"}>
                        {fit.kind === "gap" ? t("gap", { gap: usd(fit.gap) }) : t("afford.covered")}
                      </Badge>
                    )}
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
          </Panel>
        )}
      </Section>
      <Section id="forms" title={t("formsTitle")}>
        <Panel as="ul" list>
          {forms.map((f) => (
            <AidFormRow key={f.kind} kind={f.kind} state={f.state} dueOn={f.dueOn ? f.dueOn.toISOString().slice(0, 10) : null} label={a(`aidForms.${f.kind as "ISFAA"}`)} />
          ))}
        </Panel>
      </Section>
    </Container>
  );
}
