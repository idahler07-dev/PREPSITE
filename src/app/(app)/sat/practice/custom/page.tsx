import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/server/auth/session";
import { Container, PageHeader } from "@/components/layout/page-header";
import { DrillBuilder } from "@/components/practice/drill-builder";
import { domainOfSkill } from "@/lib/taxonomy";
import { weakSkills } from "@/server/coach/service";

export async function generateMetadata() {
  const t = await getTranslations("practice");
  return { title: t("customTitle") };
}

/** The full drill builder: skills, difficulty, timing, count and code range, plus saved settings. */
export default async function CustomDrillPage({ searchParams }: { searchParams: Promise<{ skill?: string; section?: string }> }) {
  const user = await requireUser("/sat/practice/custom");
  const sp = await searchParams;
  const skillDomain = sp.skill ? domainOfSkill(sp.skill) : undefined;
  const t = await getTranslations("practice");
  const [weak, savedDrills] = await Promise.all([
    weakSkills(user.id),
    db.savedDrill.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, config: true } }),
  ]);
  return (
    <Container size="narrow">
      <PageHeader title={t("customTitle")} description={t("customIntro")} back={{ href: "/sat/practice", label: t("title") }} />
      <DrillBuilder
        weakSkills={weak}
        saved={savedDrills.map((d) => ({ id: d.id, name: d.name, config: d.config as Record<string, unknown> }))}
        initial={
          skillDomain
            ? { section: skillDomain.section, domains: [skillDomain.key], skills: [sp.skill!] }
            : sp.section === "RW" || sp.section === "MATH"
              ? { section: sp.section }
              : undefined
        }
      />
    </Container>
  );
}
