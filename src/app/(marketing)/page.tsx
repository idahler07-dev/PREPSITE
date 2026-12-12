import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Check, Clock, Flag, Highlighter, ListOrdered, Calculator, XCircle } from "lucide-react";
import { getCurrentUser } from "@/server/auth/session";
import { enabledProviders } from "@/server/payments";
import { getFeaturedQuestion } from "@/server/landing";
import { freeLimits, paidPlans } from "@/config/plans";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { FaqList } from "@/components/marketing/faq-list";
import { QuestionDemo } from "@/components/home/question-demo";
import { cn } from "@/lib/utils";

const FAQ_KEYS = ["official", "score", "device", "mistake", "pay"] as const;
const CALLOUT_ICONS = [Clock, Calculator, Highlighter, XCircle, Flag, ListOrdered];

/** Landing page: one job, get a visitor into the free diagnostic. Real product, plain sections, no decoration. */
export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  const t = await getTranslations("lp");
  const f = await getTranslations("faq");
  const b = await getTranslations("billing");
  const startHref = "/login";
  const question = await getFeaturedQuestion();
  const canPay = enabledProviders("USD").length > 0;

  const steps = t.raw("steps.items") as { title: string; body: string }[];
  const callouts = t.raw("runner.callouts") as string[];
  const features = t.raw("features.items") as { title: string; body: string }[];
  const choices = t.raw("explain.choices") as string[];
  const traps = t.raw("explain.traps") as string[];
  const freeItems = (t.raw("pricing.freeItems") as string[]).map((s) => s.replace("{count}", String(freeLimits.questionsPerDay ?? 0)));
  const paidItems = t.raw("pricing.paidItems") as string[];

  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid w-full max-w-[1200px] items-center gap-12 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-24 lg:pb-28">
        <div>
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">{t("hero.eyebrow")}</p>
          <h1 className="mt-4 font-display text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-6xl">{t("hero.title")}</h1>
          <p className="mt-5 max-w-[34rem] text-lg text-muted-foreground">{t("hero.sub")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={startHref}>{t("hero.primary")}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#how">{t("hero.secondary")}</a>
            </Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{t("hero.note")}</p>
        </div>
        {question && <QuestionDemo question={question} ctaHref={startHref} />}
      </section>

      {/* How it works */}
      <section id="how" aria-labelledby="how-title" className="scroll-mt-16 border-y border-border bg-section-tint py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <h2 id="how-title" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t("steps.title")}</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-2xl border border-border bg-surface p-6">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">{i + 1}</span>
                <h3 className="mt-4 font-display text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Test screen */}
      <section aria-labelledby="runner-title" className="mx-auto w-full max-w-[1200px] px-4 py-20 sm:px-6">
        <div className="max-w-[40rem]">
          <h2 id="runner-title" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t("runner.title")}</h2>
          <p className="mt-4 text-lg text-muted-foreground">{t("runner.body")}</p>
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <TestScreenSketch s={(k) => t(`sketch.${k}`)} choices={t.raw("sketch.choices") as string[]} />
          <ul className="grid content-start gap-3">
            {callouts.map((c, i) => {
              const Icon = CALLOUT_ICONS[i] ?? Check;
              return (
                <li key={c} className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
                  <Icon className="size-5 shrink-0 text-primary" aria-hidden />
                  <span>{c}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Explanations */}
      <section aria-labelledby="explain-title" className="border-y border-border bg-section-tint py-20">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 id="explain-title" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t("explain.title")}</h2>
            <p className="mt-4 text-lg text-muted-foreground">{t("explain.body")}</p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-6">
            <p className="font-medium">{t("explain.q")}</p>
            <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {choices.map((c, i) => {
                const key = "ABCD"[i];
                const right = key === t("explain.correct");
                return (
                  <li key={key} className={cn("flex items-center gap-2 rounded-[10px] border px-3 py-2", right ? "border-correct bg-correct-soft" : "border-border")}>
                    <span className="font-semibold">{key}</span> {c}
                    {right && <Check className="ms-auto size-4 text-correct-ink" aria-hidden />}
                  </li>
                );
              })}
            </ul>
            <div className="mt-5 space-y-3 text-sm">
              <p>
                <span className="font-semibold">{t("explain.ideaLabel")} </span>
                {t("explain.idea")}
              </p>
              <p>
                <span className="font-semibold">{t("explain.stepsLabel")} </span>
                {t("explain.steps")}
              </p>
              <ul className="space-y-1 text-muted-foreground">
                {traps.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section aria-labelledby="features-title" className="mx-auto w-full max-w-[1200px] px-4 py-20 sm:px-6">
        <h2 id="features-title" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t("features.title")}</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((x) => (
            <li key={x.title} className="rounded-2xl border border-border bg-surface p-6">
              <h3 className="font-display text-lg font-semibold">{x.title}</h3>
              <p className="mt-2 text-muted-foreground">{x.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Pricing */}
      <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-16 border-y border-border bg-section-tint py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <h2 id="pricing-title" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{t("pricing.title")}</h2>
          <p className="mt-3 text-lg text-muted-foreground">{t("pricing.sub")}</p>
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <PlanCard name={t("pricing.free")} price={t("pricing.freePrice")} note="" items={freeItems} href={startHref} cta={t("pricing.start")} />
            {paidPlans.map((p) => {
              const checkout = `/checkout?plan=${p.id}&currency=USD`;
              return (
                <PlanCard
                  key={p.id}
                  name={b(`plans.${p.id}.name`)}
                  price={`$${p.price.USD}`}
                  note={p.periodDays ? t("pricing.per", { days: p.periodDays }) : t("pricing.testday")}
                  items={paidItems}
                  href={canPay ? `/login?next=${encodeURIComponent(checkout)}` : undefined}
                  cta={canPay ? t("pricing.choose") : t("pricing.soon")}
                  featured={!!p.featured}
                  badge={p.featured ? t("pricing.best") : undefined}
                />
              );
            })}
          </ul>
          {!canPay && <p className="mt-6 text-sm text-muted-foreground">{t("pricing.beta")}</p>}
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-title" className="mx-auto w-full max-w-[760px] px-4 py-20 sm:px-6">
        <h2 id="faq-title" className="mb-8 font-display text-3xl font-bold tracking-tight sm:text-4xl">{t("faq.title")}</h2>
        <FaqList items={FAQ_KEYS.map((k) => ({ q: f(`items.${k}.q`), a: f(`items.${k}.a`) }))} />
      </section>

      {/* Final CTA */}
      <section className="border-t border-border bg-primary-soft py-16">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{t("final.title")}</h2>
            <p className="mt-2 text-muted-foreground">{t("final.body")}</p>
          </div>
          <Button asChild size="lg">
            <Link href={startHref}>{t("final.cta")}</Link>
          </Button>
        </div>
      </section>
    </>
  );
}

function PlanCard({ name, price, note, items, href, cta, featured, badge }: { name: string; price: string; note: string; items: string[]; href?: string; cta: string; featured?: boolean; badge?: string }) {
  return (
    <li className={cn("relative flex flex-col rounded-2xl bg-surface p-6", featured ? "border-2 border-primary" : "border border-border")}>
      {badge && <span className="absolute -top-3 left-6 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">{badge}</span>}
      <h3 className="font-display text-lg font-semibold">{name}</h3>
      <p className="mt-2 font-display text-3xl font-bold tabular-nums">{price}</p>
      <p className="mt-1 min-h-5 text-sm text-muted-foreground">{note}</p>
      <ul className="mt-5 flex-1 space-y-2 text-sm">
        {items.map((i) => (
          <li key={i} className="flex gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            {i}
          </li>
        ))}
      </ul>
      {href ? (
        <Button asChild variant={featured ? "default" : "outline"} className="mt-6 w-full">
          <Link href={href}>{cta}</Link>
        </Button>
      ) : (
        <Button variant="outline" className="mt-6 w-full" disabled>
          {cta}
        </Button>
      )}
    </li>
  );
}

/** A plain drawing of the test screen layout (header, passage, question, footer). Replaced by a real screenshot later. */
function TestScreenSketch({ s, choices }: { s: (key: string) => string; choices: string[] }) {
  return (
    <div aria-hidden className="overflow-hidden rounded-2xl border border-border bg-surface text-xs">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <span className="font-semibold">{s("section")}</span>
        <span className="font-semibold tabular-nums">{s("timer")}</span>
        <span className="text-muted-foreground">{s("tools")}</span>
      </div>
      <div className="grid grid-cols-2 divide-x divide-border">
        <div className="space-y-2 p-5 font-serif text-[13px] leading-6 text-muted-foreground">
          <p>{s("p1")}</p>
          <p className="rounded bg-[var(--hl-yellow)] px-1 text-[var(--hl-text)]">{s("p2")}</p>
        </div>
        <div className="space-y-2 p-5">
          <p className="font-medium">{s("q")}</p>
          {choices.map((c, i) => (
            <div key={c} className={cn("flex items-center gap-2 rounded-lg border px-2 py-1.5", i === 0 ? "border-primary bg-primary-soft" : "border-border", i === 2 && "line-through opacity-60")}>
              <span className="flex size-5 items-center justify-center rounded-full border text-[10px] font-semibold">{"ABCD"[i]}</span>
              {c}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-border px-4 py-3">
        <span className="text-muted-foreground">{s("name")}</span>
        <span className="rounded-md bg-foreground px-2 py-1 text-background">{s("progress")}</span>
        <span className="rounded-md bg-primary px-3 py-1 text-primary-foreground">{s("next")}</span>
      </div>
    </div>
  );
}
