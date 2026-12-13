import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { makeUser, resetDb } from "./helpers";

process.env.EMAIL_TRANSPORT = "outbox";
const colleges = await import("@/server/admissions/colleges");
const deadlines = await import("@/server/admissions/deadlines");
const essays = await import("@/server/admissions/essays");
const aid = await import("@/server/admissions/aid");
const apps = await import("@/server/admissions/applications");
const jobs = await import("@/server/admissions/jobs");
const parent = await import("@/server/admissions/parent");
const admin = await import("@/server/admissions/admin");

const labels = { satTest: "SAT", satRegister: "SAT registration", round: (k: string) => k, aid: "Aid" };

async function college(name: string, extra: Record<string, unknown> = {}) {
  return db.college.create({ data: { name, slug: name.toLowerCase().replace(/\W+/g, "-"), state: "NY", sample: true, ...extra } });
}

beforeEach(resetDb);

describe("college list", () => {
  it("adds with tracker steps, computes fit, keeps order, and enforces the free limit", async () => {
    const u = await makeUser();
    const cs = await Promise.all(Array.from({ length: 6 }, (_, i) => college(`Test College ${i}`, { sat25: 1200, sat75: 1400, acceptanceRate: 0.7 })));
    for (const c of cs.slice(0, 5)) await colleges.addToList(u.id, c.id);
    await expect(colleges.addToList(u.id, cs[5]!.id)).rejects.toMatchObject({ code: "LIST_LIMIT" });
    const list = await colleges.getList(u.id, 1450);
    expect(list).toHaveLength(5);
    expect(list[0]!.fit).toBe("SAFETY");
    expect(list[0]!.steps).toHaveLength(10);
    await colleges.updateEntry(u.id, list[0]!.id, { fitOverride: "REACH" });
    await colleges.reorderList(u.id, [list[4]!.id, list[0]!.id]);
    const again = await colleges.getList(u.id, 1450);
    expect(again[0]!.id).toBe(list[4]!.id);
    expect(again[1]!.fit).toBe("REACH");
    expect(await db.analyticsEvent.count({ where: { name: "college added" } })).toBe(5);
  });

  it("search filters, discover skips, paste", async () => {
    const u = await makeUser();
    await college("Alpha University", { acceptanceRate: 0.1, control: "PRIVATE_NONPROFIT", state: "MA" });
    const b = await college("Beta State University", { acceptanceRate: 0.8, control: "PUBLIC", state: "CA", sat25: 1000, sat75: 1200 });
    expect((await colleges.searchColleges({ sort: "name", page: 1, control: "PUBLIC" }, null)).rows.map((r) => r.name)).toEqual(["Beta State University"]);
    expect((await colleges.searchColleges({ sort: "name", page: 1, region: "NORTHEAST" }, null)).total).toBe(1);
    expect((await colleges.searchColleges({ sort: "fit", page: 1 }, 1300)).rows[0]!.fit).toBe("SAFETY");
    const first = await colleges.discoverNext(u.id, 1100);
    expect(first?.id).toBe(b.id);
    await colleges.skipCollege(u.id, b.id);
    expect((await colleges.discoverNext(u.id, 1100))?.name).toBe("Alpha University");
    const r = await colleges.pasteIntoList(u.id, "1. Alpha University\n2. Nowhere College");
    expect(r).toEqual({ added: ["Alpha University"], notFound: ["Nowhere College"], limitHit: false });
  });
});

describe("deadlines", () => {
  it("merges own items, list rounds and SAT dates; reminders go once", async () => {
    const u = await makeUser();
    const c = await college("Gamma College", { timeZone: "America/New_York" });
    await db.collegeRound.create({ data: { collegeId: c.id, kind: "EARLY_ACTION", cycleYear: 2027, deadline: new Date("2026-12-26"), aidDeadline: new Date("2027-01-05") } });
    await db.collegeRound.create({ data: { collegeId: c.id, kind: "REGULAR", cycleYear: 2027, deadline: new Date("2027-01-15") } });
    await colleges.addToList(u.id, c.id);
    await deadlines.addDeadline(u.id, { title: "Ask Ms. Karimova for a letter", dueOn: "2026-12-19" });
    const items = await deadlines.deadlineItems(u.id, labels, { today: "2026-12-12" });
    expect(items[0]).toMatchObject({ kind: "OWN", date: "2026-12-19" });
    expect(items.filter((i) => i.kind === "ROUND")).toHaveLength(2);
    expect(items.some((i) => i.kind === "AID")).toBe(true);
    expect(items.some((i) => i.kind === "SAT_TEST" && i.date === "2027-03-06")).toBe(true);
    // Only the next SAT date shows, not the whole calendar.
    expect(items.filter((i) => i.kind === "SAT_TEST")).toHaveLength(1);
    // Picking a round hides the other one.
    const entry = (await colleges.getList(u.id, null))[0]!;
    await colleges.updateEntry(u.id, entry.id, { round: "REGULAR" });
    expect((await deadlines.deadlineItems(u.id, labels, { today: "2026-12-12" })).filter((i) => i.kind === "ROUND")).toHaveLength(1);
    // 7 days before the own item
    expect(await deadlines.sendDeadlineReminders(new Date("2026-12-12T09:00:00Z"))).toBe(1);
    expect(await deadlines.sendDeadlineReminders(new Date("2026-12-12T10:00:00Z"))).toBe(0);
  });
});

describe("essays", () => {
  it("versions, basic feedback without AI, and the human review queue", async () => {
    const u = await makeUser();
    const reviewer = await makeUser();
    const e = await essays.createEssay(u.id, { title: "Personal statement", kind: "PERSONAL", wordLimit: 650 });
    const text = Array.from({ length: 40 }, (_, i) => `word${i}`).join(" ");
    await essays.saveEssayContent(u.id, e.id, text);
    await essays.saveVersion(u.id, e.id, "First draft");
    await essays.saveEssayContent(u.id, e.id, "changed");
    const v = (await essays.getEssay(u.id, e.id)).versions[0]!;
    await essays.restoreVersion(u.id, e.id, v.id);
    const after = await essays.getEssay(u.id, e.id);
    expect(after.content).toBe(text);
    expect(after.versions).toHaveLength(2);
    const fb = await essays.requestFeedback(u.id, e.id);
    expect(fb.ai).toBe(false);
    expect(fb.feedback.length).toContain("40 of 650");
    const other = await makeUser();
    await expect(essays.getEssay(other.id, e.id)).rejects.toMatchObject({ status: 404 });
    const r = await essays.requestReview(u.id, e.id, "Is the ending clear?");
    await expect(essays.requestReview(u.id, e.id, null)).rejects.toMatchObject({ code: "ALREADY_REQUESTED" });
    expect(await essays.reviewQueue()).toHaveLength(1);
    await essays.claimReview(reviewer.id, r.id);
    await expect(essays.returnReview(other.id, r.id, "nope nope nope")).rejects.toMatchObject({ code: "NOT_YOURS" });
    await essays.returnReview(reviewer.id, r.id, "The ending is clear; the middle drifts.");
    expect((await essays.getEssay(u.id, e.id)).reviews[0]!.state).toBe("RETURNED");
  });
});

describe("aid and applications", () => {
  it("aid forms follow the list; tracker steps; submitted moves status", async () => {
    const u = await makeUser();
    const c = await college("Delta University", { cssProfile: true, intlAid: "NEED_AWARE" });
    await colleges.addToList(u.id, c.id);
    await aid.saveAidProfile(u.id, { incomeBand: "10K_30K", savingsBand: "UNDER_5K", currency: "UZS", payer: "FAMILY", canPayUsd: 5000, needsAid: true });
    const a = await aid.getAid(u.id);
    expect(a.forms.map((f) => f.kind)).toContain("CSS_PROFILE");
    await aid.setAidForm(u.id, "CSS_PROFILE", "DONE", "2026-11-01");
    expect((await aid.getAid(u.id)).forms.find((f) => f.kind === "CSS_PROFILE")?.state).toBe("DONE");
    const app = await apps.getApplication(u.id, c.slug);
    await apps.setStep(u.id, app.id, "SUBMITTED", "DONE");
    expect((await db.collegeListEntry.findUnique({ where: { id: app.id } }))?.status).toBe("SUBMITTED");
    await apps.addRecommender(u.id, { name: "Ms. Karimova", role: "TEACHER", subject: "Math" });
    const rec = (await apps.listRecommenders(u.id))[0]!;
    await apps.updateRecommender(u.id, rec.id, { state: "ASKED" });
    expect((await apps.listRecommenders(u.id))[0]!.askedOn).not.toBeNull();
  });
});

describe("parent report, deletion and the importer", () => {
  it("parent summary hides essay titles unless allowed", async () => {
    const u = await makeUser();
    await db.user.update({ where: { id: u.id }, data: { parentEmail: "parent@test.local" } });
    await essays.createEssay(u.id, { title: "Secret title", kind: "PERSONAL" });
    expect((await parent.parentSummary(u.id)).text).not.toContain("Secret title");
    await db.user.update({ where: { id: u.id }, data: { parentSeesEssays: true } });
    expect((await parent.parentSummary(u.id)).text).toContain("Secret title");
    expect(await parent.sendParentReports()).toBe(1);
  });

  it("scheduled deletions are removed after 7 days only", async () => {
    const a = await makeUser();
    const b = await makeUser();
    await db.user.update({ where: { id: a.id }, data: { deletionScheduledAt: new Date(Date.now() - 8 * 86_400_000) } });
    await db.user.update({ where: { id: b.id }, data: { deletionScheduledAt: new Date() } });
    expect(await jobs.purgeDeletedAccounts()).toBe(1);
    expect(await db.user.findUnique({ where: { id: b.id } })).not.toBeNull();
  });

  it("imports from College Scorecard and keeps hand-entered facts", async () => {
    const fakeFetch = (async () =>
      new Response(JSON.stringify({ results: [{ id: 555, "school.name": "Sample Institute", "school.state": "CA", "school.ownership": 2, "latest.admissions.admission_rate.overall": 0.2 }] }), {
        status: 200,
      })) as unknown as typeof fetch;
    const r = await admin.importByNames(["Sample Institute"], fakeFetch);
    expect(r.imported).toEqual(["Sample Institute"]);
    const c = await db.college.findUniqueOrThrow({ where: { unitId: 555 }, include: { sources: true } });
    expect(c).toMatchObject({ slug: "sample-institute", timeZone: "America/Los_Angeles", acceptanceRate: 0.2 });
    expect(c.sources[0]!.field).toBe("scorecard");
    await db.college.update({ where: { id: c.id }, data: { intlAid: "NEED_BLIND" } });
    await admin.importByNames(["Sample Institute"], fakeFetch);
    expect((await db.college.findUniqueOrThrow({ where: { unitId: 555 } })).intlAid).toBe("NEED_BLIND");
    expect((await admin.staleColleges()).noRounds).toHaveLength(1);
  });
});

describe("owner college editing", () => {
  it("adds by hand, saves a round twice as one, replaces requirements, and marks facts checked", async () => {
    const c = await admin.createCollegeByHand("Hand Added College", "CA");
    expect(c.slug).toBe("hand-added-college");
    expect(c.timeZone).toBe("America/Los_Angeles");
    const again = await admin.createCollegeByHand("Hand Added College", null);
    expect(again.slug).not.toBe(c.slug);

    const round = { kind: "REGULAR" as const, cycleYear: 2027, deadline: "2027-01-05", aidDeadline: null, decisionBy: null, sourceUrl: "https://example.edu/apply" };
    await admin.saveRound(c.id, round);
    await admin.saveRound(c.id, { ...round, deadline: "2027-01-10" });
    const rounds = await db.collegeRound.findMany({ where: { collegeId: c.id } });
    expect(rounds).toHaveLength(1);
    expect(rounds[0]!.deadline?.toISOString().slice(0, 10)).toBe("2027-01-10");
    expect(rounds[0]!.verifiedAt).not.toBeNull();

    await admin.setRequirements(c.id, [{ kind: "COMMON_APP", required: true, detail: null }, { kind: "INTERVIEW", required: false, detail: "Optional" }]);
    await admin.setRequirements(c.id, [{ kind: "TRANSCRIPT", required: true, detail: null }]);
    expect((await db.collegeRequirement.findMany({ where: { collegeId: c.id } })).map((r) => r.kind)).toEqual(["TRANSCRIPT"]);

    expect(c.checkedAt).toBeNull();
    const updated = await admin.updateCollegeFacts(c.id, { sat25: 1300, sat75: 1450, markChecked: true });
    expect(updated.sat25).toBe(1300);
    expect(updated.checkedAt).not.toBeNull();
    const stale = await admin.staleColleges(new Date(), 2027);
    expect(stale.old.map((s) => s.id)).toContain(again.id);
    expect(stale.old.map((s) => s.id)).not.toContain(c.id);
    expect(stale.noRounds.map((s) => s.id)).toContain(again.id);
  });
});
