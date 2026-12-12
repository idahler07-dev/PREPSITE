import { describe, expect, it } from "vitest";
import { COMBINED_EVIDENCE, parseOfficialIndex } from "@/lib/official";

describe("official question bank index", () => {
  it("keeps IDs and labels, maps the combined evidence skill, and rejects bad rows", () => {
    const { rows, rejected } = parseOfficialIndex({
      questions: [
        { officialId: "04BCB7A9", section: "RW", domain: "INFORMATION_AND_IDEAS", skill: "CENTRAL_IDEAS_AND_DETAILS", difficulty: "EASY", stem: "never stored" },
        { officialId: "0b696a0c", section: "RW", domain: "INFORMATION_AND_IDEAS", skill: null, difficulty: "HARD" },
        { officialId: "04bcb7a9", section: "RW", domain: "INFORMATION_AND_IDEAS", skill: "INFERENCES", difficulty: "EASY" },
        { officialId: "11111111", section: "MATH", domain: "INFORMATION_AND_IDEAS", skill: "INFERENCES", difficulty: "EASY" },
        { officialId: "22222222", section: "MATH", domain: "ALGEBRA", skill: "INFERENCES", difficulty: "EASY" },
        { officialId: "nope", section: "MATH", domain: "ALGEBRA", skill: "LINEAR_FUNCTIONS", difficulty: "EASY" },
      ],
    });
    expect(rows).toEqual([
      { id: "04bcb7a9", section: "RW", domain: "INFORMATION_AND_IDEAS", skill: "CENTRAL_IDEAS_AND_DETAILS", difficulty: "EASY" },
      { id: "0b696a0c", section: "RW", domain: "INFORMATION_AND_IDEAS", skill: COMBINED_EVIDENCE, difficulty: "HARD" },
    ]);
    expect(rejected.map((r) => r.reason)).toEqual(["domain", "skill", "format"]);
  });
});
