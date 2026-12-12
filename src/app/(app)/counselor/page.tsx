import { getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { counselorLeft } from "@/server/admissions/counselor";
import { aiAvailable } from "@/server/ai/client";
import { Container, PageHeader } from "@/components/layout/page-header";
import { CounselorChat } from "@/components/admissions/counselor-chat";

export async function generateMetadata() {
  const t = await getTranslations("adm.counselor");
  return { title: t("title") };
}

export default async function CounselorPage() {
  const user = await requireUser("/counselor");
  const t = await getTranslations("adm.counselor");
  const { used, limit } = await counselorLeft(user.id);
  return (
    <Container className="max-w-[820px]">
      <PageHeader title={t("title")} description={t("description")} />
      <CounselorChat left={limit - used} enabled={aiAvailable()} />
    </Container>
  );
}
