"use client";

import { useEffect, useRef, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@/i18n/navigation";
import { wordCount, type EssayFeedbackParts } from "@/lib/admissions/essay";
import {
  askEssayFeedback,
  askHumanReview,
  autosaveEssay,
  cancelHumanReview,
  removeEssay,
  restoreEssayVersion,
  saveEssayVersion,
  updateEssay,
} from "@/server/actions/admissions";
import { useAction } from "./use-action";

export interface EditorEssay {
  id: string;
  title: string;
  prompt: string | null;
  wordLimit: number | null;
  content: string;
  done: boolean;
  collegeName: string | null;
}

/** The essay editor: autosaves after you stop typing, shows the word count against the limit. */
export function EssayEditor({ essay }: { essay: EditorEssay }) {
  const t = useTranslations("adm.essay");
  const format = useFormatter();
  const router = useRouter();
  const { pending, run } = useAction();
  const [content, setContent] = useState(essay.content);
  const [saved, setSaved] = useState<"saved" | "saving" | "unsaved" | "error">("saved");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(content);
  latest.current = content;

  useEffect(() => {
    if (content === essay.content && saved === "saved") return;
    setSaved("unsaved");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setSaved("saving");
      const r = await autosaveEssay(essay.id, latest.current);
      if (r.ok) {
        setSaved("saved");
        setSavedAt(r.data);
      } else setSaved("error");
    }, 1500);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]);

  const words = wordCount(content);
  const over = essay.wordLimit != null && words > essay.wordLimit;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <div className="grid gap-1.5">
          <Label htmlFor="essay-title">{t("titleLabel")}</Label>
          <Input
            id="essay-title"
            defaultValue={essay.title}
            maxLength={120}
            onBlur={(e) => e.target.value.trim() && e.target.value !== essay.title && run(() => updateEssay(essay.id, { title: e.target.value.trim() }))}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="essay-limit">{t("limitLabel")}</Label>
          <Input
            id="essay-limit"
            type="number"
            min={10}
            max={5000}
            className="w-32"
            defaultValue={essay.wordLimit ?? ""}
            onBlur={(e) => run(() => updateEssay(essay.id, { wordLimit: e.target.value ? Number(e.target.value) : null }))}
          />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="essay-prompt">{t("promptLabel")}</Label>
        <Textarea
          id="essay-prompt"
          rows={2}
          defaultValue={essay.prompt ?? ""}
          maxLength={2000}
          onBlur={(e) => e.target.value !== (essay.prompt ?? "") && run(() => updateEssay(essay.id, { prompt: e.target.value || null }))}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="essay-body">{t("bodyLabel")}</Label>
        <Textarea id="essay-body" rows={18} value={content} onChange={(e) => setContent(e.target.value)} maxLength={20000} className="font-serif text-base leading-relaxed" />
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <span className={over ? "font-semibold text-destructive" : "text-muted-foreground"} aria-live="polite">
            {essay.wordLimit ? t("wordsOf", { n: words, limit: essay.wordLimit }) : t("words", { n: words })}
          </span>
          <span className="text-muted-foreground" role="status">
            {saved === "saving"
              ? t("saving")
              : saved === "unsaved"
                ? t("unsaved")
                : saved === "error"
                  ? t("saveError")
                  : savedAt
                    ? t("savedAt", { time: format.dateTime(new Date(savedAt), { timeStyle: "short" }) })
                    : t("saved")}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="flex items-center gap-1.5 text-sm">
          <input type="checkbox" className="size-4" defaultChecked={essay.done} onChange={(e) => run(() => updateEssay(essay.id, { done: e.target.checked }))} />
          {t("markDone")}
        </label>
        <Button
          variant="ghost"
          size="sm"
          className="ms-auto text-destructive"
          disabled={pending}
          onClick={() => {
            if (window.confirm(t("deleteConfirm"))) run(() => removeEssay(essay.id), { refresh: false, onOk: () => router.push("/essays") });
          }}
        >
          {t("delete")}
        </Button>
      </div>
    </div>
  );
}

export function VersionControls({ essayId, versions }: { essayId: string; versions: { id: string; name: string; createdAt: string; words: number }[] }) {
  const t = useTranslations("adm.essay.versions");
  const format = useFormatter();
  const { pending, run } = useAction();
  const [name, setName] = useState("");
  return (
    <div className="space-y-3">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveEssayVersion(essayId, name), { success: t("savedToast"), onOk: () => setName("") });
        }}
      >
        <div className="grid gap-1.5">
          <Label htmlFor="version-name">{t("name")}</Label>
          <Input id="version-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder={t("namePlaceholder")} />
        </div>
        <Button type="submit" variant="secondary" disabled={pending}>
          {t("save")}
        </Button>
      </form>
      {versions.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("none")}</p>
      ) : (
        <ul className="divide-y rounded-lg border text-sm">
          {versions.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 p-2">
              <span>
                <span className="font-semibold">{v.name}</span>{" "}
                <span className="text-muted-foreground">
                  {format.dateTime(new Date(v.createdAt), { dateStyle: "medium", timeStyle: "short" })} · {t("words", { n: v.words })}
                </span>
              </span>
              <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => restoreEssayVersion(essayId, v.id), { success: t("restored") })}>
                {t("restore")}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function FeedbackView({ f, ai }: { f: EssayFeedbackParts; ai: boolean }) {
  const t = useTranslations("adm.essay.feedback");
  const list = (title: string, items: string[]) =>
    items.length > 0 && (
      <div>
        <h4 className="font-semibold">{title}</h4>
        <ul className="list-disc space-y-1 ps-5">
          {items.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </div>
    );
  const line = (title: string, text: string) =>
    text && (
      <div>
        <h4 className="font-semibold">{title}</h4>
        <p>{text}</p>
      </div>
    );
  return (
    <div className="space-y-3 rounded-lg border p-4 text-sm">
      {!ai && <p className="text-muted-foreground">{t("basic")}</p>}
      {line(t("answersPrompt"), f.answersPrompt)}
      {list(t("strengths"), f.strengths)}
      {list(t("unclear"), f.unclear)}
      {list(t("questionsToAsk"), f.questionsToAsk)}
      {line(t("structure"), f.structure)}
      {line(t("length"), f.length)}
      {line(t("nextStep"), f.nextStep)}
    </div>
  );
}

export function FeedbackButton({ essayId, used, limit }: { essayId: string; used: number; limit: number }) {
  const t = useTranslations("adm.essay.feedback");
  const { pending, run } = useAction();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button disabled={pending || used >= limit} onClick={() => run(() => askEssayFeedback(essayId))}>
        {pending ? t("working") : t("ask")}
      </Button>
      <span className="text-sm text-muted-foreground">{t("left", { n: Math.max(0, limit - used), limit })}</span>
    </div>
  );
}

export function HumanReview({
  essayId,
  reviews,
}: {
  essayId: string;
  reviews: { id: string; state: "REQUESTED" | "IN_REVIEW" | "RETURNED" | "CANCELLED"; requestedAt: string; returnedAt: string | null; comments: string | null; studentNote: string | null }[];
}) {
  const t = useTranslations("adm.essay.review");
  const format = useFormatter();
  const { pending, run } = useAction();
  const [note, setNote] = useState("");
  const open = reviews.find((r) => r.state === "REQUESTED" || r.state === "IN_REVIEW");
  return (
    <div className="space-y-3 text-sm">
      <p className="text-muted-foreground">{t("about")}</p>
      {open ? (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border p-3">
          <span>{open.state === "REQUESTED" ? t("waiting") : t("inReview")}</span>
          {open.state === "REQUESTED" && (
            <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(() => cancelHumanReview(essayId, open.id))}>
              {t("cancel")}
            </Button>
          )}
        </div>
      ) : (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => askHumanReview(essayId, note), { success: t("sent"), onOk: () => setNote("") });
          }}
        >
          <Label htmlFor="review-note">{t("note")}</Label>
          <Textarea id="review-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} />
          <Button type="submit" variant="secondary" disabled={pending}>
            {t("ask")}
          </Button>
        </form>
      )}
      {reviews
        .filter((r) => r.state === "RETURNED")
        .map((r) => (
          <div key={r.id} className="rounded-lg border p-3">
            <p className="mb-1 font-semibold">{t("returned", { date: format.dateTime(new Date(r.returnedAt ?? r.requestedAt), { dateStyle: "medium" }) })}</p>
            <p className="whitespace-pre-wrap">{r.comments}</p>
          </div>
        ))}
    </div>
  );
}
