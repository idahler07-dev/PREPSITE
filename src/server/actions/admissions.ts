"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireApiReviewer, requireApiUser, getCurrentUser } from "@/server/auth/session";
import { HttpError } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { addToList, pasteIntoList, removeFromList, reorderList, reportCollegeMistake, skipCollege, updateEntry } from "@/server/admissions/colleges";
import { addDeadline, deleteDeadline, setDeadlineDone } from "@/server/admissions/deadlines";
import {
  addTheme,
  cancelReview,
  claimReview,
  createEssay,
  deleteEssay,
  deleteTheme,
  requestFeedback,
  requestReview,
  restoreVersion,
  returnReview,
  saveEssayContent,
  saveVersion,
  updateEssayMeta,
} from "@/server/admissions/essays";
import { saveAidProfile, setAidForm } from "@/server/admissions/aid";
import { addRecommender, deleteRecommender, setStep, updateRecommender } from "@/server/admissions/applications";
import { INCOME_BANDS, PAYERS, SAVINGS_BANDS } from "@/lib/admissions/aid";
import { ROUND_KINDS } from "@/lib/admissions/requirements";
import { APPLICATION_STATUSES, STEP_STATES } from "@/lib/admissions/tracker";
import { counselorMessageSchema } from "@/lib/admissions/counselor";
import { askCounselor } from "@/server/admissions/counselor";
import { deadlineLabels } from "@/server/admissions/labels";
import { admissionsProfileSchema } from "@/lib/admissions/profile";
import { db } from "@/lib/db";
import { audit } from "@/server/audit";

type Result<T> = { ok: true; data: T } | { ok: false; error: string; message?: string };

async function run<T>(fn: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    if (e instanceof HttpError) return { ok: false, error: e.code, message: e.message };
    if (e instanceof z.ZodError) return { ok: false, error: "VALIDATION" };
    console.error(e);
    return { ok: false, error: "INTERNAL" };
  }
}

const id = z.string().min(1).max(40);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const money = z.number().int().min(0).max(1_000_000).nullable();

function refresh(...paths: string[]) {
  for (const p of paths) revalidatePath(p);
}

// ─── College list ────────────────────────────────────────────────────────────

export async function addCollege(collegeId: string) {
  return run(async () => {
    const user = await requireApiUser();
    await addToList(user.id, id.parse(collegeId));
    refresh("/colleges", "/colleges/list", "/deadlines");
    return null;
  });
}

export async function removeCollege(collegeId: string) {
  return run(async () => {
    const user = await requireApiUser();
    await removeFromList(user.id, id.parse(collegeId));
    refresh("/colleges", "/colleges/list", "/deadlines");
    return null;
  });
}

export async function skipDiscover(collegeId: string) {
  return run(async () => {
    const user = await requireApiUser();
    await skipCollege(user.id, id.parse(collegeId));
    refresh("/colleges/discover");
    return null;
  });
}

const entryPatch = z.object({
  fitOverride: z.enum(["REACH", "MATCH", "SAFETY"]).nullable().optional(),
  round: z.enum(ROUND_KINDS).nullable().optional(),
  status: z.enum(APPLICATION_STATUSES).optional(),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  notes: z.string().max(4000).nullable().optional(),
  aidOffered: money.optional(),
  netCost: money.optional(),
});

export async function updateListEntry(entryId: string, raw: unknown) {
  return run(async () => {
    const user = await requireApiUser();
    await updateEntry(user.id, id.parse(entryId), entryPatch.parse(raw));
    refresh("/colleges/list", "/applications", "/deadlines");
    return null;
  });
}

export async function saveListOrder(entryIds: string[]) {
  return run(async () => {
    const user = await requireApiUser();
    await reorderList(user.id, z.array(id).max(200).parse(entryIds));
    refresh("/colleges/list");
    return null;
  });
}

export async function pasteCollegeList(text: string) {
  return run(async () => {
    const user = await requireApiUser();
    if (!(await rateLimit(`paste:${user.id}`, 20, 3600)).ok) throw new HttpError(429, "RATE_LIMITED");
    const r = await pasteIntoList(user.id, z.string().max(5000).parse(text));
    refresh("/colleges/list");
    return r;
  });
}

export async function reportCollege(collegeId: string, field: string, message: string) {
  return run(async () => {
    // public: visitors can report a mistake too (rate limited by user or not at all for visitors' ip-less server actions)
    const user = await getCurrentUser();
    if (user && !(await rateLimit(`collegeReport:${user.id}`, 20, 3600)).ok) throw new HttpError(429, "RATE_LIMITED");
    await reportCollegeMistake(user?.id ?? null, id.parse(collegeId), z.string().min(1).max(40).parse(field), z.string().trim().min(3).max(2000).parse(message));
    return null;
  });
}

// ─── Deadlines ───────────────────────────────────────────────────────────────

const deadlineInput = z.object({ title: z.string().trim().min(1).max(120), dueOn: day, collegeId: id.nullable().optional(), note: z.string().max(1000).nullable().optional() });

export async function createDeadline(raw: unknown) {
  return run(async () => {
    const user = await requireApiUser();
    await addDeadline(user.id, deadlineInput.parse(raw));
    refresh("/deadlines", "/dashboard");
    return null;
  });
}

export async function toggleDeadline(deadlineId: string, done: boolean) {
  return run(async () => {
    const user = await requireApiUser();
    await setDeadlineDone(user.id, id.parse(deadlineId), z.boolean().parse(done));
    refresh("/deadlines", "/dashboard");
    return null;
  });
}

export async function removeDeadline(deadlineId: string) {
  return run(async () => {
    const user = await requireApiUser();
    await deleteDeadline(user.id, id.parse(deadlineId));
    refresh("/deadlines", "/dashboard");
    return null;
  });
}

// ─── Essays ──────────────────────────────────────────────────────────────────

const essayInput = z.object({
  title: z.string().trim().max(120).default(""),
  kind: z.enum(["PERSONAL", "SUPPLEMENT", "ACTIVITY", "OTHER"]).default("PERSONAL"),
  prompt: z.string().max(2000).nullable().optional(),
  wordLimit: z.number().int().min(10).max(5000).nullable().optional(),
  collegeId: id.nullable().optional(),
  promptId: id.nullable().optional(),
});

export async function newEssay(raw: unknown) {
  return run(async () => {
    const user = await requireApiUser();
    const input = essayInput.parse(raw);
    if (!input.title && !input.promptId) throw new HttpError(400, "TITLE");
    const e = await createEssay(user.id, input);
    refresh("/essays");
    return e.id;
  });
}

export async function autosaveEssay(essayId: string, content: string) {
  return run(async () => {
    const user = await requireApiUser();
    if (!(await rateLimit(`essaySave:${user.id}`, 600, 3600)).ok) throw new HttpError(429, "RATE_LIMITED");
    const r = await saveEssayContent(user.id, id.parse(essayId), z.string().parse(content));
    return r.updatedAt.toISOString();
  });
}

export async function updateEssay(essayId: string, raw: unknown) {
  return run(async () => {
    const user = await requireApiUser();
    const patch = z
      .object({ title: z.string().trim().min(1).max(120).optional(), prompt: z.string().max(2000).nullable().optional(), wordLimit: z.number().int().min(10).max(5000).nullable().optional(), done: z.boolean().optional() })
      .parse(raw);
    await updateEssayMeta(user.id, id.parse(essayId), patch);
    refresh("/essays", `/essays/${essayId}`);
    return null;
  });
}

export async function removeEssay(essayId: string) {
  return run(async () => {
    const user = await requireApiUser();
    await deleteEssay(user.id, id.parse(essayId));
    refresh("/essays");
    return null;
  });
}

export async function saveEssayVersion(essayId: string, name: string) {
  return run(async () => {
    const user = await requireApiUser();
    await saveVersion(user.id, id.parse(essayId), z.string().trim().max(80).parse(name));
    refresh(`/essays/${essayId}`);
    return null;
  });
}

export async function restoreEssayVersion(essayId: string, versionId: string) {
  return run(async () => {
    const user = await requireApiUser();
    await restoreVersion(user.id, id.parse(essayId), id.parse(versionId));
    refresh(`/essays/${essayId}`);
    return null;
  });
}

export async function askEssayFeedback(essayId: string) {
  return run(async () => {
    const user = await requireApiUser();
    if (!(await rateLimit(`essayFeedback:${user.id}`, 10, 3600)).ok) throw new HttpError(429, "RATE_LIMITED");
    const r = await requestFeedback(user.id, id.parse(essayId));
    refresh(`/essays/${essayId}`);
    return r;
  });
}

export async function askHumanReview(essayId: string, note: string) {
  return run(async () => {
    const user = await requireApiUser();
    await requestReview(user.id, id.parse(essayId), z.string().max(1000).parse(note) || null);
    refresh(`/essays/${essayId}`);
    return null;
  });
}

export async function cancelHumanReview(essayId: string, reviewId: string) {
  return run(async () => {
    const user = await requireApiUser();
    await cancelReview(user.id, id.parse(reviewId));
    refresh(`/essays/${essayId}`);
    return null;
  });
}

export async function createTheme(title: string, notes: string) {
  return run(async () => {
    const user = await requireApiUser();
    await addTheme(user.id, z.string().trim().min(1).max(120).parse(title), z.string().max(4000).parse(notes));
    refresh("/essays/brainstorm");
    return null;
  });
}

export async function removeTheme(themeId: string) {
  return run(async () => {
    const user = await requireApiUser();
    await deleteTheme(user.id, id.parse(themeId));
    refresh("/essays/brainstorm");
    return null;
  });
}

// ─── Reviewers ───────────────────────────────────────────────────────────────

export async function takeReview(reviewId: string) {
  return run(async () => {
    const user = await requireApiReviewer();
    await claimReview(user.id, id.parse(reviewId));
    refresh("/reviews");
    return null;
  });
}

export async function sendReviewBack(reviewId: string, comments: string) {
  return run(async () => {
    const user = await requireApiReviewer();
    await returnReview(user.id, id.parse(reviewId), z.string().trim().min(10).max(20_000).parse(comments));
    refresh("/reviews");
    return null;
  });
}

// ─── Aid ─────────────────────────────────────────────────────────────────────

const aidInput = z.object({
  incomeBand: z.enum(INCOME_BANDS).nullable(),
  savingsBand: z.enum(SAVINGS_BANDS).nullable(),
  currency: z.string().length(3).toUpperCase().default("USD"),
  payer: z.enum(PAYERS).nullable(),
  canPayUsd: money,
  needsAid: z.boolean(),
});

export async function saveAid(raw: unknown) {
  return run(async () => {
    const user = await requireApiUser();
    await saveAidProfile(user.id, aidInput.parse(raw));
    refresh("/aid");
    return null;
  });
}

export async function updateAidForm(kind: string, state: string, dueOn: string | null) {
  return run(async () => {
    const user = await requireApiUser();
    await setAidForm(user.id, z.string().max(40).parse(kind), z.enum(STEP_STATES).parse(state), dueOn ? day.parse(dueOn) : null);
    refresh("/aid");
    return null;
  });
}

// ─── Applications ────────────────────────────────────────────────────────────

export async function updateStep(entryId: string, kind: string, state: string, note?: string | null) {
  return run(async () => {
    const user = await requireApiUser();
    await setStep(user.id, id.parse(entryId), z.string().max(40).parse(kind), z.enum(STEP_STATES).parse(state), note === undefined ? undefined : z.string().max(1000).nullable().parse(note));
    refresh("/applications");
    return null;
  });
}

export async function createRecommender(raw: unknown) {
  return run(async () => {
    const user = await requireApiUser();
    await addRecommender(user.id, z.object({ name: z.string().trim().min(1).max(80), role: z.enum(["TEACHER", "COUNSELOR", "OTHER"]), subject: z.string().max(80).nullable().optional() }).parse(raw));
    refresh("/applications");
    return null;
  });
}

export async function changeRecommender(recommenderId: string, raw: unknown) {
  return run(async () => {
    const user = await requireApiUser();
    await updateRecommender(user.id, id.parse(recommenderId), z.object({ state: z.enum(["NOT_ASKED", "ASKED", "AGREED", "SUBMITTED"]).optional(), note: z.string().max(1000).nullable().optional() }).parse(raw));
    refresh("/applications");
    return null;
  });
}

export async function removeRecommender(recommenderId: string) {
  return run(async () => {
    const user = await requireApiUser();
    await deleteRecommender(user.id, id.parse(recommenderId));
    refresh("/applications");
    return null;
  });
}

// ─── AI counselor ────────────────────────────────────────────────────────────

export async function counselorTurn(messages: unknown) {
  return run(async () => {
    const user = await requireApiUser();
    if (!(await rateLimit(`counselor:${user.id}`, 10, 60)).ok) throw new HttpError(429, "RATE_LIMITED");
    const parsed = z.array(counselorMessageSchema).min(1).max(40).parse(messages);
    return askCounselor(user.id, parsed, await deadlineLabels());
  });
}

// ─── Admissions profile (onboarding and settings) ─────────────────────────────

export async function saveAdmissionsProfile(raw: unknown) {
  return run(async () => {
    const user = await requireApiUser();
    const parsed = admissionsProfileSchema().safeParse(raw);
    if (!parsed.success) throw new HttpError(400, "VALIDATION", parsed.error.issues[0]?.path.join(".") ?? "");
    const data = parsed.data;
    if (data.parentEmail && data.parentEmail === user.email?.toLowerCase()) throw new HttpError(400, "VALIDATION", "parentEmail");
    await db.user.update({ where: { id: user.id }, data });
    if (data.parentEmail !== undefined) await audit(user.id, "user.parent-email", "User", user.id, { set: data.parentEmail != null });
    refresh("/settings", "/sat", "/onboarding");
    return null;
  });
}
