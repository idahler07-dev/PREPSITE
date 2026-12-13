import { getTranslations } from "next-intl/server";
import siteConfig from "@site";
import { requireUser } from "@/server/auth/session";
import { currentPlan } from "@/server/coach/service";
import { dayInZone } from "@/lib/stats/streak";
import type { WeeklyPlan } from "@/lib/coach/plan";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Container, PageHeader, Panel } from "@/components/layout/page-header";
import { WeekView } from "@/components/learning/plan-view";
import { RefreshPlanButton } from "@/components/learning/refresh-plan";

export async function generateMetadata() {
  const t = await getTranslations("coach");
  return { title: t("title") };
}

/** This week, one day under the other: what to do today and the days after, with minutes and a link per session. */
export default async function PlanPage() {
  const user = await requireUser("/sat/plan");
  const t = await getTranslations("coach");
  const row = await currentPlan(user.id);
  const plan = row.plan as unknown as WeeklyPlan;
  const tz = siteConfig.defaultTimeZone;
  const today = dayInZone(new Date(), tz);
  return (
    <Container size="narrow">
      <PageHeader
        title={t("title")}
        description={plan.daysToTest !== null ? t("subtitleDays", { days: plan.daysToTest, minutes: plan.minutesPerDay }) : t("subtitle", { minutes: plan.minutesPerDay })}
        actions={
          plan.daysToTest === null ? (
            <>
              <Button asChild variant="outline">
                <Link href="/settings/sat">{t("setTestDate")}</Link>
              </Button>
              <RefreshPlanButton />
            </>
          ) : (
            <RefreshPlanButton />
          )
        }
      />
      {row.message && <Panel className="p-5 text-sm">{row.message}</Panel>}
      <WeekView plan={plan} today={today} startDay={dayInZone(user.createdAt, tz)} />
      {!plan.days.some((d) => d.date > today) && <p className="text-sm text-muted-foreground">{t("nextWeekSoon")}</p>}
      <p className="text-xs text-muted-foreground">{t("howItWorks")}</p>
    </Container>
  );
}
