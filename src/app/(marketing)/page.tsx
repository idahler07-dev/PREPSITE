import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowRight, CalendarCheck, GraduationCap, Target } from "lucide-react";
import { getCurrentUser } from "@/server/auth/session";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Cal } from "@/components/brand/cal";

const POINT_ICONS = [GraduationCap, CalendarCheck, Target];

type Row = { title: string; meta: string; status: string };

/**
 * Homepage. Phone and desktop are laid out separately:
 * - Desktop: text on the left, a picture of the app on the right; points in three columns.
 * - Phone: one column, full-width buttons, the app picture under the text, points as rows.
 * Signed-in visitors go to Home.
 */
export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect("/home");

  const t = await getTranslations("lp");
  const points = t.raw("points") as { title: string; body: string }[];
  const steps = t.raw("steps") as { title: string; body: string }[];
  const rows = t.raw("previewRows") as Row[];

  return (
    <>
      <section className="mx-auto grid w-full max-w-[1160px] items-center gap-10 px-4 pt-10 pb-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-10 lg:pt-24 lg:pb-24">
        <div>
          <p className="text-sm font-semibold text-primary">{t("eyebrow")}</p>
          <h1 className="mt-3 font-display text-[2.125rem] leading-[1.08] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl lg:text-[3.5rem]">{t("title")}</h1>
          <p className="mt-4 max-w-[34rem] text-[17px] leading-relaxed text-muted-foreground lg:mt-5 lg:text-lg">{t("sub")}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:mt-9">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/login">
                {t("primary")}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
              <Link href="/pricing">{t("secondary")}</Link>
            </Button>
          </div>
          <p className="mt-3 text-center text-sm text-muted-foreground sm:text-start">{t("note")}</p>
        </div>

        {/* A picture of the app, made of the app's own parts. */}
        <figure className="relative">
          <div aria-hidden className="absolute -inset-6 -z-10 rounded-[32px] bg-gradient-to-br from-primary-soft via-transparent to-accent-soft opacity-80 blur-2xl" />
          <div className="rounded-2xl border bg-surface p-4 shadow-[var(--elev-lg)] sm:p-5">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{t("previewTitle")}</p>
              <span className="text-xs text-muted-foreground">{t("previewNote")}</span>
            </div>
            <ul className="mt-4 divide-y divide-border rounded-xl border">
              {rows.map((r, i) => (
                <li key={r.title} className="flex items-center gap-3 px-3.5 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-sm font-bold text-primary">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{r.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{r.meta}</p>
                  </div>
                  <Badge variant={i === 0 ? "success" : "secondary"} className="hidden shrink-0 sm:inline-flex">
                    {r.status}
                  </Badge>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-start gap-3 rounded-xl bg-primary-soft p-3.5">
              <Cal mood="happy" className="size-10" />
              <p className="text-sm leading-snug">{t("previewCal")}</p>
            </div>
          </div>
        </figure>
      </section>

      <section aria-labelledby="lp-points" className="border-y bg-surface">
        <div className="mx-auto w-full max-w-[1160px] px-4 py-12 sm:px-6 lg:px-10 lg:py-20">
          <h2 id="lp-points" className="sr-only">
            {t("eyebrow")}
          </h2>
          {/* Phone: rows. Desktop: three columns. */}
          <ul className="grid gap-px overflow-hidden rounded-2xl border bg-border lg:grid-cols-3 lg:gap-8 lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent">
            {points.map((p, i) => {
              const Icon = POINT_ICONS[i] ?? Target;
              return (
                <li key={p.title} className="flex gap-4 bg-surface p-4 lg:block lg:p-0">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary lg:size-11">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <div className="min-w-0 lg:mt-4">
                    <h3 className="font-semibold lg:text-lg">{p.title}</h3>
                    <p className="mt-0.5 text-sm text-muted-foreground lg:mt-1.5 lg:text-[15px]">{p.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="lp-steps" className="mx-auto w-full max-w-[1160px] px-4 py-12 sm:px-6 lg:px-10 lg:py-20">
        <h2 id="lp-steps" className="font-display text-2xl font-bold tracking-tight lg:text-[2rem]">
          {t("stepsTitle")}
        </h2>
        <ol className="mt-6 grid gap-6 lg:mt-10 lg:grid-cols-3 lg:gap-10">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4 lg:block">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-action text-sm font-bold text-action-foreground">{i + 1}</span>
              <div className="lg:mt-4">
                <h3 className="font-semibold lg:text-lg">{s.title}</h3>
                <p className="mt-0.5 text-sm text-muted-foreground lg:mt-1.5 lg:text-[15px]">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-4 pb-14 sm:px-6 lg:px-10 lg:pb-24">
        <div className="mx-auto flex w-full max-w-[1160px] flex-col items-center gap-5 rounded-3xl bg-action px-6 py-10 text-center text-action-foreground lg:flex-row lg:justify-between lg:px-14 lg:py-14 lg:text-start">
          <div className="flex flex-col items-center gap-4 lg:flex-row">
            <Cal mood="love" animate className="size-14" />
            <div>
              <p className="font-display text-2xl font-bold tracking-tight">{t("ctaTitle")}</p>
              <p className="mt-1 opacity-80">{t("ctaBody")}</p>
            </div>
          </div>
          <Button asChild size="lg" variant="brand" className="w-full sm:w-auto">
            <Link href="/login">{t("primary")}</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
