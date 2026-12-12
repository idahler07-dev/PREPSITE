"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@/i18n/navigation";
import { addCollege, counselorTurn, createDeadline } from "@/server/actions/admissions";

type Suggestion = { type: "ADD_COLLEGE"; collegeId: string; name: string; slug: string } | { type: "ADD_DEADLINE"; title: string; dueOn: string };
type Msg = { role: "user" | "assistant"; content: string; suggestions?: Suggestion[] };

/** Chat with the AI counselor. History lives in the page only; suggestions are tapped to act. */
export function CounselorChat({ left, enabled }: { left: number; enabled: boolean }) {
  const t = useTranslations("adm.counselor");
  const e = useTranslations("adm.errors");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [remaining, setRemaining] = useState(left);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [pending, start] = useTransition();

  const send = () => {
    const content = text.trim();
    if (!content) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setText("");
    start(async () => {
      const r = await counselorTurn(next.map(({ role, content }) => ({ role, content })));
      if (r.ok) {
        setMessages([...next, { role: "assistant", content: r.data.reply, suggestions: r.data.suggestions }]);
        setRemaining((n) => n - 1);
      } else {
        toast.error(["AI_OFF", "AI_LIMIT", "RATE_LIMITED"].includes(r.error) ? e(r.error as "AI_OFF", { n: r.message ?? "" }) : e("INTERNAL"));
        setMessages(messages);
        setText(content);
      }
    });
  };

  const act = (s: Suggestion, key: string) =>
    start(async () => {
      const r = s.type === "ADD_COLLEGE" ? await addCollege(s.collegeId) : await createDeadline({ title: s.title, dueOn: s.dueOn });
      if (r.ok) {
        setDone((d) => new Set(d).add(key));
        toast.success(s.type === "ADD_COLLEGE" ? t("addedCollege", { name: s.name }) : t("addedDeadline"));
      } else toast.error(e(r.error === "LIST_LIMIT" ? "LIST_LIMIT" : "INTERNAL", { n: r.message ?? "" }));
    });

  if (!enabled) return <p className="rounded-2xl border bg-surface p-5">{t("off")}</p>;

  return (
    <div className="space-y-4">
      <ol className="space-y-3" aria-live="polite">
        {messages.length === 0 && <li className="text-muted-foreground">{t("intro")}</li>}
        {messages.map((m, i) => (
          <li key={i} className={m.role === "user" ? "ms-8 rounded-xl bg-primary-soft p-3" : "me-8 rounded-xl border p-3"}>
            <p className="mb-1 text-xs font-semibold text-muted-foreground">{m.role === "user" ? t("you") : t("counselor")}</p>
            <p className="whitespace-pre-wrap">{m.content}</p>
            {m.suggestions && m.suggestions.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {m.suggestions.map((s, j) => {
                  const key = `${i}-${j}`;
                  return done.has(key) ? (
                    <span key={key} className="text-sm text-muted-foreground">
                      {t("done")}
                    </span>
                  ) : (
                    <Button key={key} size="sm" variant="outline" disabled={pending} onClick={() => act(s, key)}>
                      {s.type === "ADD_COLLEGE" ? t("addCollege", { name: s.name }) : t("addDeadline", { title: s.title, date: s.dueOn })}
                    </Button>
                  );
                })}
              </div>
            )}
          </li>
        ))}
        {pending && <li className="text-muted-foreground">{t("thinking")}</li>}
      </ol>
      <form
        className="space-y-2"
        onSubmit={(ev) => {
          ev.preventDefault();
          send();
        }}
      >
        <Label htmlFor="counselor-input">{t("ask")}</Label>
        <Textarea id="counselor-input" rows={3} value={text} onChange={(ev) => setText(ev.target.value)} maxLength={2000} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={pending || !text.trim() || remaining <= 0}>
            {t("send")}
          </Button>
          <span className="text-sm text-muted-foreground">{t("left", { n: Math.max(0, remaining) })}</span>
          <Link href="/colleges/list" className="text-sm text-primary underline">
            {t("myList")}
          </Link>
        </div>
      </form>
      <p className="text-sm text-muted-foreground">{t("disclaimer")}</p>
    </div>
  );
}
