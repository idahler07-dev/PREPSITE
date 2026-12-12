import "server-only";
import { db } from "@/lib/db";

/** The score used for fit: latest official score, else the student's own current score. */
export async function scoreForFit(userId: string): Promise<number | null> {
  const [official, user] = await Promise.all([
    db.officialScore.findFirst({ where: { userId }, orderBy: { takenOn: "desc" }, select: { total: true } }),
    db.user.findUnique({ where: { id: userId }, select: { currentScore: true } }),
  ]);
  return official?.total ?? user?.currentScore ?? null;
}
