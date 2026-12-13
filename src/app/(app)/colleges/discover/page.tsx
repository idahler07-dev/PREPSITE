import { getTranslations } from "next-intl/server";
import { requireUser } from "@/server/auth/session";
import { discoverNext } from "@/server/admissions/colleges";
import { scoreForFit } from "@/server/admissions/score";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { CollegeFacts, FitBadge } from "@/components/admissions/college-facts";
import { DiscoverButtons } from "@/components/admissions/discover-buttons";

export async function generateMetadata() {
  const t = await getTranslations("adm.discover");
  return { title: t("title") };
}

/** One college at a time, closest to the student's score first: add or skip. */
export default async function DiscoverPage() {
  const user = await requireUser("/colleges/discover");
  const t = await getTranslations("adm.discover");
  const a = await getTranslations("adm");
  const score = await scoreForFit(user.id);
  const c = await discoverNext(user.id, score);
  return (
    <Container size="narrow">
      <PageHeader back={{ href: "/colleges", label: t("back") }} title={t("title")} description={score == null ? t("noScore") : t("description", { score })} />
      {!c ? (
        <EmptyState title={t("doneTitle")} body={t("doneBody")} action={<Link href="/colleges/list" className="font-semibold text-primary underline">{t("toList")}</Link>} />
      ) : (
        <article className="space-y-4 rounded-xl border p-6" aria-live="polite">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold">
                <Link href={`/colleges/${c.slug}`} className="hover:underline">
                  {c.name}
                </Link>
              </h2>
              <p className="text-sm text-muted-foreground">
                {[c.city, c.state].filter(Boolean).join(", ")} · {a(`control.${c.control ?? "UNKNOWN"}`)} · {a(`intlAid.${c.intlAid}`)}
              </p>
            </div>
            <FitBadge fit={c.fit} />
          </div>
          <CollegeFacts c={c} />
          {c.majors.length > 0 && <p className="text-sm text-muted-foreground">{c.majors.slice(0, 6).join(", ")}</p>}
          <DiscoverButtons collegeId={c.id} />
          <p className="text-sm text-muted-foreground">{t("left", { n: c.left })}</p>
        </article>
      )}
    </Container>
  );
}
