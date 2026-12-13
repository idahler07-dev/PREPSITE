import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/server/auth/session";
import { Container, PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { RankPairs } from "@/components/admissions/rank-pairs";

export async function generateMetadata() {
  const t = await getTranslations("adm.rank");
  return { title: t("title") };
}

const MAX = 12;

export default async function RankPage() {
  const user = await requireUser("/colleges/rank");
  const t = await getTranslations("adm.rank");
  const entries = await db.collegeListEntry.findMany({
    where: { userId: user.id },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    take: MAX,
    select: { id: true, college: { select: { name: true } } },
  });
  return (
    <Container size="narrow">
      <PageHeader back={{ href: "/colleges/list", label: t("back") }} title={t("title")} description={t("description", { max: MAX })} />
      {entries.length < 2 ? <EmptyState body={t("needTwo")} /> : <RankPairs entries={entries.map((e) => ({ id: e.id, name: e.college.name }))} />}
    </Container>
  );
}
