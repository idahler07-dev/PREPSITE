import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CalendarCheck, GraduationCap, Target } from "lucide-react";
import { getCurrentUser } from "@/server/auth/session";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

const POINT_ICONS = [GraduationCap, CalendarCheck, Target];

/**
 * Homepage placeholder: one short hero and three plain points. It stands in
 * until the new brand and its homepage are ready; signed-in visitors go to Home.
 */
export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect("/home");

  const t = await getTranslations("lp");
  const points = t.raw("points") as { title: string; body: string }[];

  return (
    <section className="mx-auto w-full max-w-[720px] px-4 pt-16 pb-20 sm:px-6 lg:pt-24 lg:pb-28">
      <p className="text-sm font-semibold text-primary">{t("eyebrow")}</p>
      <h1 className="mt-3 font-display text-4xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">{t("title")}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{t("sub")}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/login">{t("primary")}</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/pricing">{t("secondary")}</Link>
        </Button>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{t("note")}</p>

      <ul className="mt-14 divide-y divide-border rounded-2xl border bg-surface">
        {points.map((p, i) => {
          const Icon = POINT_ICONS[i] ?? Target;
          return (
            <li key={p.title} className="flex gap-4 px-5 py-4">
              <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
              <div className="min-w-0">
                <h2 className="font-semibold">{p.title}</h2>
                <p className="text-sm text-muted-foreground">{p.body}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
