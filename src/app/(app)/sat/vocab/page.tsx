import { getLocale, getTranslations } from "next-intl/server";
import { BookOpen, Clock, Sparkles } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import { vocabCounts, vocabSession } from "@/server/vocab/service";
import { Flashcards } from "@/components/learning/flashcards";

export async function generateMetadata() {
  const t = await getTranslations("vocab");
  return { title: t("title") };
}


/** Vocabulary: a stats strip and a swipeable deck (brief §9: redesigned, not removed). */
export default async function VocabPage() {
  const user = await requireUser("/sat/vocab");
  const t = await getTranslations("vocab");
  const locale = await getLocale();
  const [cards, counts] = await Promise.all([vocabSession(user.id), vocabCounts(user.id)]);
  const stats = [
    { label: t("stats.due"), value: counts.due, icon: Clock, tone: "bg-review-soft text-review" },
    { label: t("stats.learning"), value: counts.learning, icon: BookOpen, tone: "bg-primary-soft text-primary" },
    { label: t("stats.new"), value: counts.unseen, icon: Sparkles, tone: "bg-accent-soft text-accent-ink" },
  ];
  return (
    <div className="relative mx-auto w-full max-w-[720px] px-4 pt-6 pb-16 sm:px-6 lg:pt-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-[1.75rem] leading-tight font-bold tracking-tight lg:text-[2rem]">{t("title")}</h1>
        <ul className="flex gap-2">
          {stats.map((s) => (
            <li key={s.label} className={`flex items-center gap-2 rounded-2xl px-3 py-2 ${s.tone}`}>
              <s.icon className="size-4" aria-hidden />
              <span className="text-base font-semibold tabular-nums">{s.value}</span>
              <span className="text-xs font-semibold">{s.label}</span>
            </li>
          ))}
        </ul>
      </header>
      <Flashcards
        cards={cards.map((c) => ({
          id: c.id,
          word: c.word,
          partOfSpeech: c.partOfSpeech,
          definition: c.definition,
          example: c.example,
          translation: (c.translations as Record<string, string>)[locale] ?? "",
          isNew: c.isNew,
        }))}
      />
    </div>
  );
}
