import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { ADMISSIONS_LIMITS } from "@/config/admissions";
import { fitBand, shownFit, type Fit } from "@/lib/admissions/fit";
import { ADMIT_BANDS, COST_BANDS, REGIONS, SIZE_BANDS, type CollegeFilters } from "@/lib/admissions/search";
import { matchCollege, pasteLines } from "@/lib/admissions/paste";
import { STEP_KINDS } from "@/lib/admissions/tracker";
import { getEntitlement } from "@/server/billing/entitlement";
import { HttpError } from "@/server/http";
import { track } from "@/server/analytics/events";

export const collegeCardSelect = {
  id: true,
  slug: true,
  name: true,
  city: true,
  state: true,
  control: true,
  undergradSize: true,
  acceptanceRate: true,
  sat25: true,
  sat75: true,
  testPolicy: true,
  intlAid: true,
  costOfAttendance: true,
  cssProfile: true,
  timeZone: true,
} as const satisfies Prisma.CollegeSelect;

export type CollegeCard = Prisma.CollegeGetPayload<{ select: typeof collegeCardSelect }>;

export const PAGE_SIZE = 24;

function whereFor(f: CollegeFilters): Prisma.CollegeWhereInput {
  const and: Prisma.CollegeWhereInput[] = [{ published: true }];
  if (f.q) and.push({ OR: [{ name: { contains: f.q, mode: "insensitive" } }, { city: { contains: f.q, mode: "insensitive" } }] });
  if (f.state) and.push({ state: f.state });
  if (f.region) and.push({ state: { in: REGIONS[f.region] } });
  if (f.size) and.push({ undergradSize: { gte: SIZE_BANDS[f.size][0], lte: SIZE_BANDS[f.size][1] } });
  if (f.control === "PUBLIC") and.push({ control: "PUBLIC" });
  if (f.control === "PRIVATE") and.push({ control: { in: ["PRIVATE_NONPROFIT", "PRIVATE_FORPROFIT"] } });
  if (f.admit) and.push({ acceptanceRate: { gte: ADMIT_BANDS[f.admit][0], lt: ADMIT_BANDS[f.admit][1] } });
  if (f.satMin) and.push({ sat75: { gte: f.satMin } });
  if (f.satMax) and.push({ sat25: { lte: f.satMax } });
  if (f.policy) and.push({ testPolicy: f.policy });
  if (f.aid === "ANY") and.push({ intlAid: { in: ["NEED_BLIND", "NEED_AWARE", "LIMITED"] } });
  else if (f.aid) and.push({ intlAid: f.aid });
  if (f.cost) and.push({ costOfAttendance: { gte: COST_BANDS[f.cost][0], lte: COST_BANDS[f.cost][1] } });
  if (f.major) and.push({ majors: { has: f.major } });
  return { AND: and };
}

const FIT_ORDER: Record<Fit, number> = { MATCH: 0, SAFETY: 1, REACH: 2 };

/** College search. Open without an account; `score` adds a fit to each row. */
export async function searchColleges(f: CollegeFilters, score: number | null) {
  const where = whereFor(f);
  const orderBy: Prisma.CollegeOrderByWithRelationInput[] =
    f.sort === "acceptance"
      ? [{ acceptanceRate: { sort: "asc", nulls: "last" } }, { name: "asc" }]
      : f.sort === "cost"
        ? [{ costOfAttendance: { sort: "asc", nulls: "last" } }, { name: "asc" }]
        : [{ name: "asc" }];
  if (f.sort === "fit") {
    // Fit needs every match; the catalogue is small (hundreds), so sort in memory.
    const all = await db.college.findMany({ where, select: collegeCardSelect, take: 2000 });
    const rows = all
      .map((c) => ({ ...c, fit: fitBand({ score, ...c }) }))
      .sort((a, b) => (a.fit ? FIT_ORDER[a.fit] : 3) - (b.fit ? FIT_ORDER[b.fit] : 3) || a.name.localeCompare(b.name));
    return { total: rows.length, rows: rows.slice((f.page - 1) * PAGE_SIZE, f.page * PAGE_SIZE) };
  }
  const [total, rows] = await Promise.all([
    db.college.count({ where }),
    db.college.findMany({ where, select: collegeCardSelect, orderBy, skip: (f.page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
  ]);
  return { total, rows: rows.map((c) => ({ ...c, fit: fitBand({ score, ...c }) })) };
}

export async function getCollege(slug: string) {
  return db.college.findFirst({
    where: { slug, published: true },
    include: {
      rounds: { orderBy: [{ cycleYear: "desc" }, { deadline: "asc" }] },
      requirements: { orderBy: { kind: "asc" } },
      sources: { orderBy: { retrievedAt: "desc" } },
      prompts: { orderBy: [{ cycleYear: "desc" }, { id: "asc" }] },
    },
  });
}

export async function compareColleges(slugs: string[]) {
  const list = slugs.slice(0, ADMISSIONS_LIMITS.compareMax);
  const rows = await db.college.findMany({
    where: { slug: { in: list }, published: true },
    select: { ...collegeCardSelect, majors: true, tuitionOutOfState: true, rounds: { select: { kind: true, deadline: true, cycleYear: true } } },
  });
  return list.map((s) => rows.find((r) => r.slug === s)).filter((r): r is NonNullable<typeof r> => !!r);
}

export async function listSizeLimit(userId: string): Promise<number> {
  const ent = await getEntitlement(userId);
  return ent.premium ? ADMISSIONS_LIMITS.paidListSize : ADMISSIONS_LIMITS.freeListSize;
}

/** The student's college list, in their order, with fit. */
export async function getList(userId: string, score: number | null) {
  const entries = await db.collegeListEntry.findMany({
    where: { userId },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    include: { college: { select: { ...collegeCardSelect, rounds: { select: { kind: true, deadline: true, cycleYear: true } } } }, steps: true },
  });
  return entries.map((e) => ({ ...e, fit: shownFit(e.fitOverride, { score, ...e.college }), computedFit: fitBand({ score, ...e.college }) }));
}

export async function addToList(userId: string, collegeId: string) {
  const existing = await db.collegeListEntry.findUnique({ where: { userId_collegeId: { userId, collegeId } } });
  if (existing) return existing;
  const [count, limit, college] = await Promise.all([
    db.collegeListEntry.count({ where: { userId } }),
    listSizeLimit(userId),
    db.college.findFirst({ where: { id: collegeId, published: true }, select: { id: true } }),
  ]);
  if (!college) throw new HttpError(404, "NOT_FOUND");
  if (count >= limit) throw new HttpError(402, "LIST_LIMIT", String(limit));
  const entry = await db.collegeListEntry.create({
    data: { userId, collegeId, position: count, steps: { create: STEP_KINDS.map((kind) => ({ kind })) } },
  });
  await db.collegeSkip.deleteMany({ where: { userId, collegeId } });
  await track(userId, "college added", { collegeId });
  return entry;
}

export async function removeFromList(userId: string, collegeId: string) {
  await db.collegeListEntry.deleteMany({ where: { userId, collegeId } });
}

export interface EntryPatch {
  fitOverride?: Fit | null;
  round?: "EARLY_DECISION" | "EARLY_DECISION_2" | "EARLY_ACTION" | "RESTRICTIVE_EARLY_ACTION" | "REGULAR" | "ROLLING" | null;
  status?: "CONSIDERING" | "APPLYING" | "SUBMITTED" | "ACCEPTED" | "WAITLISTED" | "DEFERRED" | "REJECTED" | "WITHDRAWN" | "ENROLLED";
  rating?: number | null;
  notes?: string | null;
  aidOffered?: number | null;
  netCost?: number | null;
}

export async function updateEntry(userId: string, entryId: string, patch: EntryPatch) {
  const entry = await db.collegeListEntry.findFirst({ where: { id: entryId, userId } });
  if (!entry) throw new HttpError(404, "NOT_FOUND");
  const decided = patch.status && ["ACCEPTED", "WAITLISTED", "DEFERRED", "REJECTED"].includes(patch.status);
  return db.collegeListEntry.update({
    where: { id: entryId },
    data: { ...patch, ...(decided && !entry.decidedAt ? { decidedAt: new Date() } : {}) },
  });
}

/** Save a new order (ids of the student's entries, first = top). */
export async function reorderList(userId: string, entryIds: string[]) {
  const own = await db.collegeListEntry.findMany({ where: { userId }, select: { id: true } });
  const ownIds = new Set(own.map((e) => e.id));
  const ordered = entryIds.filter((id) => ownIds.has(id));
  const rest = own.map((e) => e.id).filter((id) => !ordered.includes(id));
  await db.$transaction([...ordered, ...rest].map((id, position) => db.collegeListEntry.update({ where: { id }, data: { position } })));
}

/** Discover: one college at a time, closest to the student's score first. */
export async function discoverNext(userId: string, score: number | null) {
  const where: Prisma.CollegeWhereInput = {
    published: true,
    listEntries: { none: { userId } },
    skips: { none: { userId } },
  };
  const pool = await db.college.findMany({ where, select: { ...collegeCardSelect, majors: true }, take: 400 });
  if (pool.length === 0) return null;
  const mid = (c: { sat25: number | null; sat75: number | null }) => (c.sat25 != null && c.sat75 != null ? (c.sat25 + c.sat75) / 2 : null);
  const ranked = pool
    .map((c) => ({ c, d: score != null && mid(c) != null ? Math.abs(mid(c)! - score) : 10_000 }))
    .sort((a, b) => a.d - b.d || a.c.name.localeCompare(b.c.name));
  const c = ranked[0]!.c;
  return { ...c, fit: fitBand({ score, ...c }), left: pool.length };
}

export async function skipCollege(userId: string, collegeId: string) {
  await db.collegeSkip.upsert({ where: { userId_collegeId: { userId, collegeId } }, create: { userId, collegeId }, update: {} });
}

/** Paste a list: add every line that matches a college; report the rest. */
export async function pasteIntoList(userId: string, text: string) {
  const lines = pasteLines(text);
  const colleges = await db.college.findMany({ where: { published: true }, select: { id: true, name: true } });
  const added: string[] = [];
  const notFound: string[] = [];
  let limitHit = false;
  for (const line of lines) {
    const m = matchCollege(line, colleges);
    if (!m) {
      notFound.push(line);
      continue;
    }
    try {
      await addToList(userId, m.id);
      added.push(m.name);
    } catch (e) {
      if (e instanceof HttpError && e.code === "LIST_LIMIT") {
        limitHit = true;
        break;
      }
      throw e;
    }
  }
  return { added, notFound, limitHit };
}

export async function reportCollegeMistake(userId: string | null, collegeId: string, field: string, message: string) {
  const college = await db.college.findUnique({ where: { id: collegeId }, select: { id: true } });
  if (!college) throw new HttpError(404, "NOT_FOUND");
  return db.collegeReport.create({ data: { collegeId, userId, field: field.slice(0, 40), message: message.slice(0, 2000) } });
}
