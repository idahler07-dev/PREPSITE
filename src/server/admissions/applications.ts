import "server-only";
import { db } from "@/lib/db";
import { STEP_KINDS, type StepKind, type StepStateKey } from "@/lib/admissions/tracker";
import { HttpError } from "@/server/http";

export async function getApplication(userId: string, collegeSlug: string) {
  const entry = await db.collegeListEntry.findFirst({
    where: { userId, college: { slug: collegeSlug } },
    include: {
      college: { include: { rounds: { orderBy: { deadline: "asc" } }, requirements: true, prompts: true } },
      steps: true,
    },
  });
  if (!entry) throw new HttpError(404, "NOT_FOUND");
  // Older entries may miss a step kind added later.
  const missing = STEP_KINDS.filter((k) => !entry.steps.some((s) => s.kind === k));
  if (missing.length) {
    await db.applicationStep.createMany({ data: missing.map((kind) => ({ entryId: entry.id, kind })), skipDuplicates: true });
    entry.steps = await db.applicationStep.findMany({ where: { entryId: entry.id } });
  }
  entry.steps.sort((a, b) => STEP_KINDS.indexOf(a.kind as StepKind) - STEP_KINDS.indexOf(b.kind as StepKind));
  return entry;
}

export async function setStep(userId: string, entryId: string, kind: string, state: StepStateKey, note?: string | null) {
  if (!STEP_KINDS.includes(kind as StepKind)) throw new HttpError(400, "BAD_STEP");
  const entry = await db.collegeListEntry.findFirst({ where: { id: entryId, userId }, select: { id: true, status: true } });
  if (!entry) throw new HttpError(404, "NOT_FOUND");
  await db.applicationStep.upsert({
    where: { entryId_kind: { entryId, kind } },
    create: { entryId, kind, state, note: note ?? null },
    update: { state, ...(note === undefined ? {} : { note }) },
  });
  // Ticking "Submitted" moves the application along.
  if (kind === "SUBMITTED" && state === "DONE" && ["CONSIDERING", "APPLYING"].includes(entry.status)) {
    await db.collegeListEntry.update({ where: { id: entryId }, data: { status: "SUBMITTED" } });
  }
}

export async function listRecommenders(userId: string) {
  return db.recommender.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });
}

export async function addRecommender(userId: string, input: { name: string; role: string; subject?: string | null }) {
  return db.recommender.create({ data: { userId, name: input.name.slice(0, 80), role: input.role, subject: input.subject?.slice(0, 80) ?? null } });
}

export async function updateRecommender(userId: string, id: string, patch: { state?: "NOT_ASKED" | "ASKED" | "AGREED" | "SUBMITTED"; note?: string | null }) {
  const r = await db.recommender.updateMany({
    where: { id, userId },
    data: { ...patch, ...(patch.state === "ASKED" ? { askedOn: new Date() } : {}) },
  });
  if (r.count === 0) throw new HttpError(404, "NOT_FOUND");
}

export async function deleteRecommender(userId: string, id: string) {
  await db.recommender.deleteMany({ where: { id, userId } });
}
