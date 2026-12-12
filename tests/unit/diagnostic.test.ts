import { describe, expect, it } from "vitest";
import { DOMAINS } from "@/lib/taxonomy";
import { estimateRange, pickDiagnostic, weakestSkills, type DiagCandidate } from "@/lib/practice/diagnostic";
import { seededRandom } from "@/lib/practice/drill";

function bank(): DiagCandidate[] {
  const out: DiagCandidate[] = [];
  for (const d of DOMAINS)
    for (const difficulty of ["EASY", "MEDIUM", "HARD"] as const)
      for (let i = 0; i < 3; i++) out.push({ id: `${d.key}-${difficulty}-${i}`, section: d.section, domain: d.key, difficulty });
  return out;
}

describe("diagnostic", () => {
  it("picks 10 per section and covers every domain", () => {
    const ids = pickDiagnostic(bank(), seededRandom(7));
    expect(ids).toHaveLength(20);
    expect(new Set(ids).size).toBe(20);
    for (const d of DOMAINS) expect(ids.some((id) => id.startsWith(`${d.key}-`))).toBe(true);
  });
  it("still fills from what exists when domains are thin", () => {
    const thin = bank().filter((c) => c.domain === "ALGEBRA" || c.section === "RW");
    const ids = pickDiagnostic(thin, seededRandom(1));
    expect(ids.filter((id) => id.startsWith("ALGEBRA"))).toHaveLength(9);
  });
  it("estimates a range that rises with harder correct answers", () => {
    const all = (correct: boolean) =>
      (["RW", "MATH"] as const).flatMap((section) => Array.from({ length: 10 }, () => ({ section, skill: "X", difficulty: "MEDIUM" as const, correct })));
    expect(estimateRange(all(true)).total).toEqual({ low: 1480, high: 1600 });
    expect(estimateRange(all(false)).total).toEqual({ low: 400, high: 520 });
    expect(estimateRange([]).total).toBeNull();
  });
  it("lists the skills with the most misses", () => {
    const a = (skill: string, correct: boolean) => ({ section: "MATH" as const, skill, difficulty: "EASY" as const, correct });
    const weak = weakestSkills([a("A", false), a("A", false), a("B", false), a("B", true), a("C", true), a("D", false)]);
    expect(weak.map((w) => w.skill)).toEqual(["A", "D", "B"]);
  });
});
