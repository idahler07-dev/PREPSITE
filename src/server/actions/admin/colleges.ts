"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireApiOwner } from "@/server/auth/session";
import { HttpError } from "@/server/http";
import { audit } from "@/server/audit";
import { rateLimit } from "@/server/rate-limit";
import {
  addPrompt,
  addSource,
  closeCollegeReport,
  createCollegeByHand,
  deleteCollege,
  deletePrompt,
  deleteRound,
  deleteSource,
  importByNames,
  saveRound,
  setRequirements,
  updateCollegeFacts,
} from "@/server/admissions/admin";
import { REQUIREMENT_KINDS, ROUND_KINDS } from "@/lib/admissions/requirements";
import { STARTER_COLLEGES } from "@/config/colleges-starter";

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
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable();
const url = z.string().url().max(500).refine((u) => /^https?:\/\//.test(u));
const int = (max: number) => z.number().int().min(0).max(max).nullable();

function refresh(collegeId?: string) {
  revalidatePath("/manage/colleges");
  if (collegeId) revalidatePath(`/manage/colleges/${collegeId}`);
  revalidatePath("/colleges");
}

export async function importColleges(names: string, useStarter: boolean) {
  return run(async () => {
    const user = await requireApiOwner();
    if (!(await rateLimit(`collegeImport:${user.id}`, 10, 3600)).ok) throw new HttpError(429, "RATE_LIMITED");
    const list = useStarter ? [...STARTER_COLLEGES] : z.string().max(10_000).parse(names).split(/\r?\n/);
    const r = await importByNames(list);
    await audit(user.id, "college.import", "College", null, { imported: r.imported.length, missed: r.missed.length });
    refresh();
    return r;
  });
}

export async function addCollegeByHand(name: string, state: string) {
  return run(async () => {
    const user = await requireApiOwner();
    const c = await createCollegeByHand(z.string().trim().min(2).max(160).parse(name), z.string().trim().length(2).toUpperCase().nullable().parse(state || null));
    await audit(user.id, "college.create", "College", c.id, { name: c.name });
    refresh();
    return c.id;
  });
}

const factsSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  city: z.string().trim().max(80).nullable().optional(),
  state: z.string().trim().length(2).toUpperCase().nullable().optional(),
  control: z.enum(["PUBLIC", "PRIVATE_NONPROFIT", "PRIVATE_FORPROFIT"]).nullable().optional(),
  undergradSize: int(500_000).optional(),
  acceptanceRate: z.number().min(0).max(1).nullable().optional(),
  sat25: z.number().int().min(400).max(1600).nullable().optional(),
  sat75: z.number().int().min(400).max(1600).nullable().optional(),
  testPolicy: z.enum(["REQUIRED", "OPTIONAL", "BLIND", "UNKNOWN"]).optional(),
  intlAid: z.enum(["NEED_BLIND", "NEED_AWARE", "LIMITED", "NONE", "UNKNOWN"]).optional(),
  costOfAttendance: int(500_000).optional(),
  tuitionOutOfState: int(500_000).optional(),
  majors: z.array(z.string().trim().min(1).max(80)).max(60).optional(),
  website: url.nullable().optional(),
  timeZone: z.string().max(60).refine((z) => { try { new Intl.DateTimeFormat("en", { timeZone: z }); return true; } catch { return false; } }).optional(),
  aidNote: z.string().max(2000).nullable().optional(),
  cssProfile: z.boolean().optional(),
  published: z.boolean().optional(),
  markChecked: z.boolean().optional(),
});

export async function saveCollegeFacts(collegeId: string, raw: unknown) {
  return run(async () => {
    const user = await requireApiOwner();
    const input = factsSchema.parse(raw);
    await updateCollegeFacts(id.parse(collegeId), input);
    await audit(user.id, "college.update", "College", collegeId, { fields: Object.keys(input) });
    refresh(collegeId);
    return null;
  });
}

export async function removeCollegeRecord(collegeId: string) {
  return run(async () => {
    const user = await requireApiOwner();
    await deleteCollege(id.parse(collegeId));
    await audit(user.id, "college.delete", "College", collegeId, {});
    refresh();
    return null;
  });
}

export async function saveCollegeRound(collegeId: string, raw: unknown) {
  return run(async () => {
    const user = await requireApiOwner();
    const input = z
      .object({ kind: z.enum(ROUND_KINDS), cycleYear: z.number().int().min(2024).max(2040), deadline: day, aidDeadline: day, decisionBy: day, sourceUrl: url.nullable() })
      .parse(raw);
    await saveRound(id.parse(collegeId), input);
    await audit(user.id, "college.round", "College", collegeId, { kind: input.kind, cycleYear: input.cycleYear });
    refresh(collegeId);
    return null;
  });
}

export async function removeCollegeRound(collegeId: string, roundId: string) {
  return run(async () => {
    const user = await requireApiOwner();
    await deleteRound(id.parse(roundId));
    await audit(user.id, "college.round.delete", "College", collegeId, {});
    refresh(collegeId);
    return null;
  });
}

export async function addCollegePrompt(collegeId: string, raw: unknown) {
  return run(async () => {
    const user = await requireApiOwner();
    const input = z.object({ cycleYear: z.number().int().min(2024).max(2040), prompt: z.string().trim().min(5).max(2000), wordLimit: z.number().int().min(10).max(5000).nullable(), required: z.boolean() }).parse(raw);
    await addPrompt(id.parse(collegeId), input);
    await audit(user.id, "college.prompt", "College", collegeId, {});
    refresh(collegeId);
    return null;
  });
}

export async function removeCollegePrompt(collegeId: string, promptId: string) {
  return run(async () => {
    const user = await requireApiOwner();
    await deletePrompt(id.parse(promptId));
    await audit(user.id, "college.prompt.delete", "College", collegeId, {});
    refresh(collegeId);
    return null;
  });
}

export async function saveCollegeRequirements(collegeId: string, raw: unknown) {
  return run(async () => {
    const user = await requireApiOwner();
    const items = z.array(z.object({ kind: z.enum(REQUIREMENT_KINDS), required: z.boolean(), detail: z.string().max(300).nullable() })).max(REQUIREMENT_KINDS.length).parse(raw);
    await setRequirements(id.parse(collegeId), items);
    await audit(user.id, "college.requirements", "College", collegeId, { count: items.length });
    refresh(collegeId);
    return null;
  });
}

export async function addCollegeSource(collegeId: string, field: string, link: string) {
  return run(async () => {
    const user = await requireApiOwner();
    await addSource(id.parse(collegeId), z.string().trim().min(1).max(40).parse(field), url.parse(link));
    await audit(user.id, "college.source", "College", collegeId, {});
    refresh(collegeId);
    return null;
  });
}

export async function removeCollegeSource(collegeId: string, sourceId: string) {
  return run(async () => {
    const user = await requireApiOwner();
    await deleteSource(id.parse(sourceId));
    await audit(user.id, "college.source.delete", "College", collegeId, { sourceId });
    refresh(collegeId);
    return null;
  });
}

export async function resolveCollegeReport(reportId: string, status: "FIXED" | "DISMISSED") {
  return run(async () => {
    const user = await requireApiOwner();
    await closeCollegeReport(id.parse(reportId), z.enum(["FIXED", "DISMISSED"]).parse(status));
    await audit(user.id, "college.report.close", "CollegeReport", reportId, { status });
    revalidatePath("/manage/college-reports");
    return null;
  });
}
