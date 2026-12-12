"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, Check, Loader2, RotateCcw, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/content/rich-text";
import { checkLandingAnswer } from "@/server/actions/landing";
import { cn } from "@/lib/utils";
import type { FeaturedQuestion } from "@/server/landing";

type Result = { correct: boolean; correctKey: string; explanationHtml: string | null };

/** A real question from the bank: pick, check on the server, read the explanation. No decorative motion. */
export function QuestionDemo({ question, ctaHref }: { question: FeaturedQuestion; ctaHref: string }) {
  const t = useTranslations("home.question");
  const [picked, setPicked] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [pending, start] = useTransition();

  function check() {
    if (!picked) return;
    start(async () => {
      const res = await checkLandingAnswer({ questionId: question.id, key: picked });
      if (res.ok) setResult({ correct: res.correct, correctKey: res.correctKey, explanationHtml: res.explanationHtml });
    });
  }

  return (
    <section aria-label={t("label")} className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="text-xs font-semibold tracking-wide text-primary uppercase">{t("label")}</span>
        <span className="text-xs text-muted-foreground">{t("pick")}</span>
      </div>
      <RichText html={question.stemHtml} className="mb-4 text-[0.98rem]" />
      <div role="radiogroup" aria-label={t("label")} className="space-y-2">
        {question.choices.map((c) => {
          const selected = picked === c.key;
          const isCorrect = !!result && c.key === result.correctKey;
          const isWrong = !!result && selected && !result.correct;
          return (
            <button
              key={c.key}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={t("choice", { key: c.key })}
              disabled={!!result}
              onClick={() => setPicked(c.key)}
              className={cn(
                "flex w-full items-center gap-3 rounded-[10px] border px-3 py-2.5 text-start text-sm transition-colors duration-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-default",
                isCorrect ? "border-correct bg-correct-soft" : isWrong ? "border-danger bg-danger-soft" : selected ? "border-primary bg-primary-soft" : "border-border hover:border-primary/50",
              )}
            >
              <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold", selected && !result ? "border-primary bg-primary text-primary-foreground" : "bg-surface")}>{c.key}</span>
              <RichText html={c.html} className="flex-1" />
              {isCorrect && <Check className="size-4 text-correct-ink" aria-hidden />}
              {isWrong && <X className="size-4 text-danger-ink" aria-hidden />}
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        {!result ? (
          <Button className="w-full" onClick={check} disabled={!picked || pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden />}
            {t("check")}
          </Button>
        ) : (
          <div className="space-y-3">
            <p role="status" className={cn("font-semibold", result.correct ? "text-correct-ink" : "text-danger-ink")}>
              {result.correct ? t("correct") : t("incorrect", { key: result.correctKey })}
            </p>
            {result.explanationHtml && (
              <div className="max-h-32 overflow-y-auto rounded-[10px] bg-surface-2 p-3 text-sm">
                <p className="mb-1 font-semibold">{t("explanation")}</p>
                <RichText html={result.explanationHtml} className="text-muted-foreground" />
              </div>
            )}
            <div className="flex gap-2">
              <Button asChild className="flex-1">
                <Link href={ctaHref}>
                  {t("more")} <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setPicked(null);
                  setResult(null);
                }}
                aria-label={t("again")}
              >
                <RotateCcw aria-hidden />
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
