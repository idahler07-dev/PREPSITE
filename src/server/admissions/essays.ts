import "server-only";
import { db } from "@/lib/db";
import { ADMISSIONS_LIMITS } from "@/config/admissions";
import { basicFeedback, essayFeedbackJsonSchema, essayFeedbackSchema, wordCount, type EssayFeedbackParts } from "@/lib/admissions/essay";
import { getEntitlement } from "@/server/billing/entitlement";
import { HttpError } from "@/server/http";
import { aiAvailable, models } from "@/server/ai/client";
import { generateJson } from "@/server/ai/structured";
import { track } from "@/server/analytics/events";

const WEEK = 7 * 86_400_000;
export const ESSAY_MAX_CHARS = 20_000;

async function ownEssay(userId: string, essayId: string) {
  const essay = await db.essay.findFirst({ where: { id: essayId, userId } });
  if (!essay) throw new HttpError(404, "NOT_FOUND");
  return essay;
}

export async function listEssays(userId: string) {
  return db.essay.findMany({
    where: { userId },
    orderBy: [{ doneAt: { sort: "asc", nulls: "first" } }, { updatedAt: "desc" }],
    select: { id: true, title: true, kind: true, wordLimit: true, content: true, doneAt: true, updatedAt: true, college: { select: { name: true, slug: true } }, reviews: { select: { state: true }, orderBy: { requestedAt: "desc" }, take: 1 } },
  });
}

/** Prompts of colleges on the list that the student has no essay for yet. */
export async function missingPrompts(userId: string) {
  const [entries, essays] = await Promise.all([
    db.collegeListEntry.findMany({ where: { userId }, select: { college: { select: { id: true, name: true, prompts: { orderBy: { cycleYear: "desc" } } } } } }),
    db.essay.findMany({ where: { userId }, select: { prompt: true, collegeId: true } }),
  ]);
  const have = new Set(essays.map((e) => `${e.collegeId}:${e.prompt}`));
  return entries.flatMap((e) =>
    e.college.prompts.filter((p) => !have.has(`${e.college.id}:${p.prompt}`)).map((p) => ({ ...p, collegeName: e.college.name })),
  );
}

export async function createEssay(
  userId: string,
  input: { title: string; kind: "PERSONAL" | "SUPPLEMENT" | "ACTIVITY" | "OTHER"; prompt?: string | null; wordLimit?: number | null; collegeId?: string | null; promptId?: string | null },
) {
  let { title, prompt, wordLimit, collegeId } = input;
  if (input.promptId) {
    const p = await db.collegePrompt.findUnique({ where: { id: input.promptId }, include: { college: { select: { name: true } } } });
    if (!p) throw new HttpError(404, "NOT_FOUND");
    prompt = p.prompt;
    wordLimit = p.wordLimit;
    collegeId = p.collegeId;
    title = title || p.college.name;
  }
  return db.essay.create({ data: { userId, title: title.slice(0, 120), kind: input.kind, prompt: prompt ?? null, wordLimit: wordLimit ?? null, collegeId: collegeId ?? null } });
}

export async function getEssay(userId: string, essayId: string) {
  const essay = await db.essay.findFirst({
    where: { id: essayId, userId },
    include: {
      college: { select: { name: true, slug: true } },
      versions: { orderBy: { createdAt: "desc" }, select: { id: true, name: true, createdAt: true, content: true } },
      feedback: { orderBy: { createdAt: "desc" }, take: 5 },
      reviews: { orderBy: { requestedAt: "desc" } },
    },
  });
  if (!essay) throw new HttpError(404, "NOT_FOUND");
  return essay;
}

/** Autosave. */
export async function saveEssayContent(userId: string, essayId: string, content: string) {
  await ownEssay(userId, essayId);
  if (content.length > ESSAY_MAX_CHARS) throw new HttpError(413, "TOO_LONG");
  return db.essay.update({ where: { id: essayId }, data: { content }, select: { updatedAt: true } });
}

export async function updateEssayMeta(userId: string, essayId: string, patch: { title?: string; prompt?: string | null; wordLimit?: number | null; done?: boolean }) {
  await ownEssay(userId, essayId);
  const { done, ...rest } = patch;
  return db.essay.update({ where: { id: essayId }, data: { ...rest, ...(done === undefined ? {} : { doneAt: done ? new Date() : null }) } });
}

export async function deleteEssay(userId: string, essayId: string) {
  await db.essay.deleteMany({ where: { id: essayId, userId } });
}

export async function saveVersion(userId: string, essayId: string, name: string) {
  const essay = await ownEssay(userId, essayId);
  return db.essayVersion.create({ data: { essayId, name: name.slice(0, 80) || new Date().toISOString().slice(0, 16).replace("T", " "), content: essay.content } });
}

/** Restore a named version (the current text is saved as a version first, so nothing is lost). */
export async function restoreVersion(userId: string, essayId: string, versionId: string) {
  const essay = await ownEssay(userId, essayId);
  const v = await db.essayVersion.findFirst({ where: { id: versionId, essayId } });
  if (!v) throw new HttpError(404, "NOT_FOUND");
  await db.$transaction([
    db.essayVersion.create({ data: { essayId, name: `Before restoring “${v.name}”`, content: essay.content } }),
    db.essay.update({ where: { id: essayId }, data: { content: v.content } }),
  ]);
}

export async function feedbackLeft(userId: string): Promise<{ used: number; limit: number }> {
  const ent = await getEntitlement(userId);
  const limit = ent.premium ? ADMISSIONS_LIMITS.essayFeedbackPerWeek.paid : ADMISSIONS_LIMITS.essayFeedbackPerWeek.free;
  const used = await db.essayFeedback.count({ where: { essay: { userId }, createdAt: { gte: new Date(Date.now() - WEEK) } } });
  return { used, limit };
}

const SYSTEM = `You give feedback on a student's US college application essay.
Rules:
- Never write, rewrite, continue or "improve" any sentence of the essay. Do not offer example sentences or replacement wording. The essay must stay the student's own work.
- Comment only: say what works, what is unclear or generic (quote at most a few words to point to the place), and ask questions that help the student dig deeper.
- Judge whether the essay answers the prompt, its structure, and its length against the word limit.
- Be kind, specific and honest. Plain English for a student whose first language may not be English.
- Fill every field of the JSON schema. Arrays may be empty. Keep each item to one or two sentences.`;

/** AI feedback in fixed parts. Without an AI key, basic counts only (marked as such). */
export async function requestFeedback(userId: string, essayId: string): Promise<{ feedback: EssayFeedbackParts; ai: boolean }> {
  const essay = await ownEssay(userId, essayId);
  const words = wordCount(essay.content);
  if (words < 30) throw new HttpError(400, "TOO_SHORT");
  const { used, limit } = await feedbackLeft(userId);
  if (used >= limit) throw new HttpError(402, "FEEDBACK_LIMIT", String(limit));
  let feedback: EssayFeedbackParts;
  let ai = false;
  if (aiAvailable()) {
    feedback = await generateJson({
      model: models().smart,
      system: SYSTEM,
      user: `Prompt: ${essay.prompt ?? "(no prompt given)"}\nWord limit: ${essay.wordLimit ?? "none"}\nWord count: ${words}\n\nEssay:\n"""\n${essay.content}\n"""`,
      jsonSchema: essayFeedbackJsonSchema,
      schema: essayFeedbackSchema,
      maxTokens: 4000,
      feature: "essay_feedback",
      userId,
      refId: essayId,
    });
    ai = true;
  } else {
    feedback = basicFeedback(essay.content, essay.wordLimit);
  }
  await db.essayFeedback.create({ data: { essayId, wordCount: words, feedback: { ...feedback, ai } } });
  await track(userId, "essay feedback asked", { ai });
  return { feedback, ai };
}

// ─── Human review ────────────────────────────────────────────────────────────

export async function requestReview(userId: string, essayId: string, note: string | null) {
  const essay = await ownEssay(userId, essayId);
  if (wordCount(essay.content) < 30) throw new HttpError(400, "TOO_SHORT");
  const open = await db.reviewRequest.findFirst({ where: { essayId, state: { in: ["REQUESTED", "IN_REVIEW"] } } });
  if (open) throw new HttpError(409, "ALREADY_REQUESTED");
  return db.reviewRequest.create({ data: { essayId, userId, content: essay.content, studentNote: note?.slice(0, 1000) ?? null } });
}

export async function cancelReview(userId: string, reviewId: string) {
  const r = await db.reviewRequest.updateMany({ where: { id: reviewId, userId, state: "REQUESTED" }, data: { state: "CANCELLED" } });
  if (r.count === 0) throw new HttpError(409, "CANNOT_CANCEL");
}

export async function reviewQueue() {
  return db.reviewRequest.findMany({
    where: { state: { in: ["REQUESTED", "IN_REVIEW"] } },
    orderBy: { requestedAt: "asc" },
    include: { essay: { select: { title: true, prompt: true, wordLimit: true } }, reviewer: { select: { email: true, name: true } } },
  });
}

export async function claimReview(reviewerId: string, reviewId: string) {
  const r = await db.reviewRequest.updateMany({ where: { id: reviewId, state: "REQUESTED" }, data: { state: "IN_REVIEW", reviewerId } });
  if (r.count === 0) throw new HttpError(409, "ALREADY_CLAIMED");
}

export async function returnReview(reviewerId: string, reviewId: string, comments: string) {
  const r = await db.reviewRequest.updateMany({
    where: { id: reviewId, state: "IN_REVIEW", reviewerId },
    data: { state: "RETURNED", comments: comments.slice(0, 20_000), returnedAt: new Date() },
  });
  if (r.count === 0) throw new HttpError(409, "NOT_YOURS");
}

// ─── Story themes (brainstorm) ───────────────────────────────────────────────

export async function listThemes(userId: string) {
  return db.storyTheme.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });
}

export async function addTheme(userId: string, title: string, notes: string) {
  return db.storyTheme.create({ data: { userId, title: title.slice(0, 120), notes: notes.slice(0, 4000) } });
}

export async function deleteTheme(userId: string, id: string) {
  await db.storyTheme.deleteMany({ where: { id, userId } });
}
