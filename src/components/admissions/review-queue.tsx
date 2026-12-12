"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendReviewBack, takeReview } from "@/server/actions/admissions";
import { useAction } from "./use-action";

export function ClaimButton({ reviewId }: { reviewId: string }) {
  const t = useTranslations("adm.reviews");
  const { pending, run } = useAction();
  return (
    <Button size="sm" disabled={pending} onClick={() => run(() => takeReview(reviewId))}>
      {t("take")}
    </Button>
  );
}

export function ReturnForm({ reviewId }: { reviewId: string }) {
  const t = useTranslations("adm.reviews");
  const { pending, run } = useAction();
  const [comments, setComments] = useState("");
  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => sendReviewBack(reviewId, comments), { success: t("returned") });
      }}
    >
      <Label htmlFor={`c-${reviewId}`}>{t("comments")}</Label>
      <Textarea id={`c-${reviewId}`} rows={8} value={comments} onChange={(e) => setComments(e.target.value)} minLength={10} maxLength={20000} required />
      <p className="text-sm text-muted-foreground">{t("rule")}</p>
      <Button type="submit" disabled={pending}>
        {t("send")}
      </Button>
    </form>
  );
}
