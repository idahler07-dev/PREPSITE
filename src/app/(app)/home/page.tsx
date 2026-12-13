import { getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { Link } from "@/i18n/navigation";
import { RoadmapCard } from "@/components/admissions/roadmap-card";
import { Container, PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";

export async function generateMetadata() {
  const t = await getTranslations("adm.home");
  return { title: t("title") };
}

/** Home: the one next step, then the road to college beside the next deadlines. */
export default async function HomePage() {
  const user = await requireUser("/home");
  const t = await getTranslations("adm.home");
  const first = user.name?.split(" ")[0];

  return (
    <Container>
      <PageHeader title={first ? t("greeting", { name: first }) : t("heading")} />
      {user.applyingUS !== false ? (
        <RoadmapCard user={user} />
      ) : (
        <div className="space-y-3">
          <p className="text-muted-foreground">{t("notApplying")}</p>
          <Button asChild>
            <Link href="/sat">{t("sat.open")}</Link>
          </Button>
        </div>
      )}
    </Container>
  );
}
