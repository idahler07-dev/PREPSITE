import "server-only";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { STALE_AFTER_DAYS } from "@/config/admissions";
import { SCORECARD_FIELDS, SCORECARD_SOURCE, SCORECARD_URL, mapScorecard, zoneForState, type ScorecardCollege } from "@/lib/admissions/scorecard";
import { slugify } from "@/lib/admissions/search";
import { HttpError } from "@/server/http";

/** Search College Scorecard by name (server-side; the key never reaches the browser). */
export async function scorecardSearch(name: string, fetchImpl: typeof fetch = fetch): Promise<ScorecardCollege[]> {
  const url = new URL(SCORECARD_URL);
  url.searchParams.set("api_key", env().SCORECARD_API_KEY);
  url.searchParams.set("school.name", name);
  url.searchParams.set("school.degrees_awarded.predominant", "3");
  url.searchParams.set("fields", SCORECARD_FIELDS.join(","));
  url.searchParams.set("per_page", "5");
  const res = await fetchImpl(url, { signal: AbortSignal.timeout(15_000) });
  if (res.status === 429) throw new HttpError(429, "SCORECARD_RATE_LIMIT");
  if (!res.ok) throw new HttpError(502, "SCORECARD_ERROR", `College Scorecard answered ${res.status}`);
  const body = (await res.json()) as { results?: Record<string, unknown>[] };
  return (body.results ?? []).map(mapScorecard).filter((c): c is ScorecardCollege => !!c);
}

async function uniqueSlug(name: string, unitId: number) {
  const base = slugify(name) || `college-${unitId}`;
  const taken = await db.college.findUnique({ where: { slug: base }, select: { unitId: true } });
  return !taken || taken.unitId === unitId ? base : `${base}-${unitId}`;
}

/** Create or update a college from Scorecard data. Facts the admin entered by hand (aid, rounds, majors) are kept. */
export async function upsertFromScorecard(c: ScorecardCollege) {
  const facts = {
    name: c.name,
    city: c.city,
    state: c.state,
    control: c.control,
    website: c.website,
    undergradSize: c.undergradSize,
    acceptanceRate: c.acceptanceRate,
    sat25: c.sat25,
    sat75: c.sat75,
    testPolicy: c.testPolicy,
    costOfAttendance: c.costOfAttendance,
    tuitionOutOfState: c.tuitionOutOfState,
    checkedAt: new Date(),
  };
  const college = await db.college.upsert({
    where: { unitId: c.unitId },
    create: { ...facts, unitId: c.unitId, slug: await uniqueSlug(c.name, c.unitId), timeZone: zoneForState(c.state) },
    update: facts,
  });
  await db.collegeSource.deleteMany({ where: { collegeId: college.id, field: "scorecard" } });
  await db.collegeSource.create({ data: { collegeId: college.id, field: "scorecard", url: `${SCORECARD_SOURCE}school/?${c.unitId}` } });
  return college;
}

/** Import a list of names: the best match for each (exact name first). */
export async function importByNames(names: string[], fetchImpl: typeof fetch = fetch) {
  const imported: string[] = [];
  const missed: string[] = [];
  for (const name of names.map((n) => n.trim()).filter(Boolean).slice(0, 100)) {
    const found = await scorecardSearch(name, fetchImpl);
    const best = found.find((f) => f.name.toLowerCase() === name.toLowerCase()) ?? found[0];
    if (!best) {
      missed.push(name);
      continue;
    }
    await upsertFromScorecard(best);
    imported.push(best.name);
  }
  return { imported, missed };
}

/** Colleges whose facts are old or were never checked, and colleges with no deadlines for the coming cycle. */
export async function staleColleges(now = new Date(), cycleYear = now.getUTCFullYear() + 1) {
  const cutoff = new Date(now.getTime() - STALE_AFTER_DAYS * 86_400_000);
  const [old, noRounds] = await Promise.all([
    db.college.findMany({ where: { OR: [{ checkedAt: null }, { checkedAt: { lt: cutoff } }] }, select: { id: true, name: true, slug: true, checkedAt: true }, orderBy: { name: "asc" }, take: 200 }),
    db.college.findMany({ where: { rounds: { none: { cycleYear } } }, select: { id: true, name: true, slug: true }, orderBy: { name: "asc" }, take: 200 }),
  ]);
  return { old, noRounds, cycleYear };
}

export async function collegeReports() {
  return db.collegeReport.findMany({ where: { status: "OPEN" }, orderBy: { createdAt: "asc" }, include: { college: { select: { name: true, slug: true } } } });
}

export async function closeCollegeReport(id: string, status: "FIXED" | "DISMISSED") {
  await db.collegeReport.update({ where: { id }, data: { status } });
}

// ─── Editing by hand (owner) ─────────────────────────────────────────────────

export interface CollegeFactsInput {
  name?: string;
  city?: string | null;
  state?: string | null;
  control?: "PUBLIC" | "PRIVATE_NONPROFIT" | "PRIVATE_FORPROFIT" | null;
  undergradSize?: number | null;
  acceptanceRate?: number | null;
  sat25?: number | null;
  sat75?: number | null;
  testPolicy?: "REQUIRED" | "OPTIONAL" | "BLIND" | "UNKNOWN";
  intlAid?: "NEED_BLIND" | "NEED_AWARE" | "LIMITED" | "NONE" | "UNKNOWN";
  costOfAttendance?: number | null;
  tuitionOutOfState?: number | null;
  majors?: string[];
  website?: string | null;
  timeZone?: string;
  aidNote?: string | null;
  cssProfile?: boolean;
  published?: boolean;
  markChecked?: boolean;
}

export async function createCollegeByHand(name: string, state: string | null) {
  const base = slugify(name);
  if (!base) throw new HttpError(400, "VALIDATION");
  const taken = await db.college.findUnique({ where: { slug: base }, select: { id: true } });
  const slug = taken ? `${base}-${Date.now().toString(36)}` : base;
  return db.college.create({ data: { name, slug, state, timeZone: zoneForState(state) } });
}

export async function updateCollegeFacts(id: string, input: CollegeFactsInput) {
  const { markChecked, ...facts } = input;
  return db.college.update({ where: { id }, data: { ...facts, ...(markChecked ? { checkedAt: new Date() } : {}) } });
}

export async function deleteCollege(id: string) {
  await db.college.delete({ where: { id } });
}

export async function saveRound(
  collegeId: string,
  input: { kind: "EARLY_DECISION" | "EARLY_DECISION_2" | "EARLY_ACTION" | "RESTRICTIVE_EARLY_ACTION" | "REGULAR" | "ROLLING"; cycleYear: number; deadline: string | null; aidDeadline: string | null; decisionBy: string | null; sourceUrl: string | null },
) {
  const d = (s: string | null) => (s ? new Date(s + "T00:00:00Z") : null);
  const data = { deadline: d(input.deadline), aidDeadline: d(input.aidDeadline), decisionBy: d(input.decisionBy), sourceUrl: input.sourceUrl, verifiedAt: new Date() };
  return db.collegeRound.upsert({
    where: { collegeId_kind_cycleYear: { collegeId, kind: input.kind, cycleYear: input.cycleYear } },
    create: { collegeId, kind: input.kind, cycleYear: input.cycleYear, ...data },
    update: data,
  });
}

export async function deleteRound(id: string) {
  await db.collegeRound.delete({ where: { id } });
}

export async function addPrompt(collegeId: string, input: { cycleYear: number; prompt: string; wordLimit: number | null; required: boolean }) {
  return db.collegePrompt.create({ data: { collegeId, ...input } });
}

export async function deletePrompt(id: string) {
  await db.collegePrompt.delete({ where: { id } });
}

/** Replace the college's requirements with this set. */
export async function setRequirements(collegeId: string, items: { kind: string; required: boolean; detail: string | null }[]) {
  await db.$transaction([
    db.collegeRequirement.deleteMany({ where: { collegeId } }),
    db.collegeRequirement.createMany({ data: items.map((i) => ({ collegeId, ...i })) }),
  ]);
}

export async function addSource(collegeId: string, field: string, url: string) {
  return db.collegeSource.create({ data: { collegeId, field, url } });
}

export async function deleteSource(id: string) {
  await db.collegeSource.delete({ where: { id } });
}
