import { describe, expect, it } from "vitest";
import { buildIcs } from "@/lib/admissions/ics";
import { counselorReplySchema, trimHistory } from "@/lib/admissions/counselor";
import { admissionsProfileSchema, readAdmissionsForm } from "@/lib/admissions/profile";

describe("calendar export", () => {
  it("escapes semicolons, commas and new lines in text", () => {
    const ics = buildIcs([{ key: "own-1", kind: "OWN", date: "2027-01-01", title: "Essay; final, then\nsend" }], {
      calendarName: "Caliber",
      domain: "example.com",
      now: new Date("2026-12-12T00:00:00Z"),
    });
    expect(ics).toContain("SUMMARY:Essay\\; final\\, then\\nsend");
  });
});

describe("counselor", () => {
  it("keeps the newest turns within the limits", () => {
    const msgs = Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? ("assistant" as const) : ("user" as const), content: `m${i}` }));
    const kept = trimHistory(msgs, 4);
    expect(kept.map((m) => m.content)).toEqual(["m16", "m17", "m18", "m19"]);
  });
  it("drops older turns once the size budget is used", () => {
    const msgs = [
      { role: "user" as const, content: "a".repeat(50) },
      { role: "assistant" as const, content: "b".repeat(50) },
      { role: "user" as const, content: "c".repeat(30) },
    ];
    expect(trimHistory(msgs, 12, 90).map((m) => m.content[0])).toEqual(["b", "c"]);
  });
  it("accepts at most five suggestions", () => {
    const s = { type: "ADD_DEADLINE" as const, title: "x", dueOn: "2027-01-01" };
    expect(counselorReplySchema.safeParse({ reply: "ok", suggestions: [s, s, s, s, s] }).success).toBe(true);
    expect(counselorReplySchema.safeParse({ reply: "ok", suggestions: [s, s, s, s, s, s] }).success).toBe(false);
  });
});

describe("admissions profile", () => {
  const schema = admissionsProfileSchema(new Date("2026-12-12T00:00:00Z"));
  it("reads the onboarding form and clears empty answers", () => {
    const f = new FormData();
    f.set("grade", "11");
    f.set("country", "uz");
    f.set("startYear", "2028");
    f.set("studyMinutes", "30");
    f.set("studyTime", "");
    f.set("applyingUS", "yes");
    const parsed = schema.parse(readAdmissionsForm(f));
    expect(parsed).toMatchObject({ grade: "11", country: "UZ", startYear: 2028, studyMinutes: 30, studyTime: null, applyingUS: true });
  });
  it("rejects start years in the past, odd study times and bad parent emails", () => {
    expect(schema.safeParse({ startYear: 2020 }).success).toBe(false);
    expect(schema.safeParse({ studyMinutes: 45 }).success).toBe(false);
    expect(schema.safeParse({ parentEmail: "not-an-email" }).success).toBe(false);
    expect(schema.parse({ parentEmail: "" }).parentEmail).toBeNull();
  });
});
