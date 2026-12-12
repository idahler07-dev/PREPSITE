import { z } from "zod";
import { ALL_SKILLS, getDomain } from "@/lib/taxonomy";

/** College Board uses one "Command of Evidence" skill; the site splits it, so official rows keep this key. */
export const COMBINED_EVIDENCE = "COMMAND_OF_EVIDENCE";

const rowSchema = z.object({
  officialId: z.string().regex(/^[0-9a-f]{8}$/i),
  section: z.enum(["RW", "MATH"]),
  domain: z.string(),
  skill: z.string().nullable(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
});

export interface OfficialRow {
  id: string;
  section: "RW" | "MATH";
  domain: string;
  skill: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
}

/**
 * Read the question bank index (IDs and labels only; the file holds no question text).
 * Rows with an unknown domain or skill are reported, not imported.
 */
export function parseOfficialIndex(json: unknown): { rows: OfficialRow[]; rejected: { id: string; reason: string }[] } {
  const list = z.object({ questions: z.array(z.unknown()) }).parse(json).questions;
  const rows: OfficialRow[] = [];
  const rejected: { id: string; reason: string }[] = [];
  const seen = new Set<string>();
  for (const raw of list) {
    const r = rowSchema.safeParse(raw);
    const id = String((raw as { officialId?: unknown })?.officialId ?? "?");
    if (!r.success) {
      rejected.push({ id, reason: "format" });
      continue;
    }
    const dom = getDomain(r.data.domain);
    if (!dom || dom.section !== r.data.section) {
      rejected.push({ id, reason: "domain" });
      continue;
    }
    const skill = r.data.skill ?? COMBINED_EVIDENCE;
    if (skill !== COMBINED_EVIDENCE && (!ALL_SKILLS.includes(skill) || !dom.skills.includes(skill))) {
      rejected.push({ id, reason: "skill" });
      continue;
    }
    const key = r.data.officialId.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push({ id: key, section: r.data.section, domain: dom.key, skill, difficulty: r.data.difficulty });
  }
  return { rows, rejected };
}
