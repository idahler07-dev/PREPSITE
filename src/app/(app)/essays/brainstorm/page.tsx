import { getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { listThemes } from "@/server/admissions/essays";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader } from "@/components/layout/page-header";
import { DeleteTheme, ThemeForm } from "@/components/admissions/essay-list";

export async function generateMetadata() {
  const t = await getTranslations("adm.brainstorm");
  return { title: t("title") };
}

const QUESTIONS = ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8"] as const;

/** Questions to find essay stories, and a place to keep story ideas. */
export default async function BrainstormPage() {
  const user = await requireUser("/essays/brainstorm");
  const t = await getTranslations("adm.brainstorm");
  const themes = await listThemes(user.id);
  return (
    <Container size="narrow">
      <PageHeader
        eyebrow={
          <Link href="/essays" className="hover:underline">
            {t("back")}
          </Link>
        }
        title={t("title")}
        description={t("description")}
      />
      <section aria-labelledby="qs" className="space-y-4">
        <h2 id="qs" className="text-lg font-semibold tracking-tight">
          {t("questions")}
        </h2>
        <ol className="list-decimal space-y-2 ps-6">
          {QUESTIONS.map((q) => (
            <li key={q}>{t(`list.${q}`)}</li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="th" className="space-y-3">
        <h2 id="th" className="text-lg font-semibold tracking-tight">
          {t("themes")}
        </h2>
        {themes.length > 0 && (
          <ul className="divide-y overflow-hidden rounded-2xl border bg-surface">
            {themes.map((th) => (
              <li key={th.id} className="flex items-start justify-between gap-2 px-4 py-3">
                <div>
                  <p className="font-semibold">{th.title}</p>
                  {th.notes && <p className="whitespace-pre-wrap text-sm text-muted-foreground">{th.notes}</p>}
                </div>
                <DeleteTheme id={th.id} title={th.title} />
              </li>
            ))}
          </ul>
        )}
        <ThemeForm />
      </section>
    </Container>
  );
}
