import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import type { ScoreEstimate } from "@/lib/mock/scoring";

export interface TopBarStats {
  /** Latest practice-test estimate, else the latest official score the student logged. */
  score: number | null;
}

/** The student's latest score for the SAT overview. Cached per request. */
export const topBarStats = cache(async (userId: string): Promise<TopBarStats> => {
  const [mock, official] = await Promise.all([
    db.attempt.findFirst({ where: { userId, kind: "MOCK", status: "COMPLETED" }, orderBy: { completedAt: "desc" }, select: { scores: true } }),
    db.officialScore.findFirst({ where: { userId }, orderBy: [{ takenOn: "desc" }, { createdAt: "desc" }], select: { total: true } }),
  ]);
  const estimate = (mock?.scores as ScoreEstimate | null)?.total?.score ?? null;
  return { score: estimate ?? official?.total ?? null };
});
