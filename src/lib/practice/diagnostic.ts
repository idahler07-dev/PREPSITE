import { DOMAINS, type SectionKey } from "@/lib/taxonomy";

/** A short diagnostic: 10 Reading and Writing + 10 Math questions, spread over every domain. */
export const DIAGNOSTIC_SIZE = 20;
const PER_SECTION = DIAGNOSTIC_SIZE / 2;
const DIFFICULTY_ORDER = ["MEDIUM", "EASY", "HARD"] as const;
const WEIGHT: Record<string, number> = { EASY: 1, MEDIUM: 1.5, HARD: 2 };

export interface DiagCandidate {
  id: string;
  section: SectionKey;
  domain: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
}

/**
 * Pick questions round-robin over the section's domains (bigger domains first),
 * cycling the difficulty medium, easy, hard so each domain gets a mix.
 * Falls back to any question of the section when a domain runs out.
 */
export function pickDiagnostic(candidates: DiagCandidate[], rand: () => number = Math.random): string[] {
  const shuffled = [...candidates].sort(() => rand() - 0.5);
  const picked: string[] = [];
  for (const section of ["RW", "MATH"] as const) {
    const domains = DOMAINS.filter((d) => d.section === section).sort((a, b) => b.weight - a.weight);
    const used = new Set<string>();
    let turn = 0;
    let guard = 0;
    while (used.size < PER_SECTION && guard++ < 200) {
      const domain = domains[turn % domains.length]!;
      const want = DIFFICULTY_ORDER[Math.floor(turn / domains.length) % DIFFICULTY_ORDER.length]!;
      const pool = shuffled.filter((c) => c.section === section && !used.has(c.id));
      const q =
        pool.find((c) => c.domain === domain.key && c.difficulty === want) ??
        pool.find((c) => c.domain === domain.key) ??
        (turn >= domains.length * 3 ? pool[0] : undefined);
      if (q) used.add(q.id);
      turn++;
      if (pool.length === 0) break;
    }
    picked.push(...used);
  }
  return picked;
}

export interface DiagAnswer {
  section: SectionKey;
  skill: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  correct: boolean;
}

/**
 * A rough score range from a short diagnostic. Each section maps difficulty-weighted
 * accuracy onto 200–800; with only ten questions a section the range is wide on purpose.
 */
export function estimateRange(answers: DiagAnswer[]) {
  const section = (s: SectionKey) => {
    const rows = answers.filter((a) => a.section === s);
    if (rows.length === 0) return null;
    const total = rows.reduce((n, a) => n + WEIGHT[a.difficulty]!, 0);
    const got = rows.reduce((n, a) => n + (a.correct ? WEIGHT[a.difficulty]! : 0), 0);
    const mid = 200 + 600 * (got / total);
    return { low: round10(Math.max(200, mid - 60)), high: round10(Math.min(800, mid + 60)) };
  };
  const rw = section("RW");
  const math = section("MATH");
  const total = rw && math ? { low: rw.low + math.low, high: rw.high + math.high } : null;
  return { rw, math, total };
}

/** The three skills with the most misses (ties: lower accuracy, then fewer questions seen). */
export function weakestSkills(answers: DiagAnswer[], n = 3) {
  const by = new Map<string, { skill: string; total: number; correct: number }>();
  for (const a of answers) {
    const row = by.get(a.skill) ?? { skill: a.skill, total: 0, correct: 0 };
    row.total++;
    if (a.correct) row.correct++;
    by.set(a.skill, row);
  }
  return [...by.values()]
    .filter((r) => r.correct < r.total)
    .sort((a, b) => b.total - b.correct - (a.total - a.correct) || a.correct / a.total - b.correct / b.total || a.total - b.total)
    .slice(0, n);
}

function round10(n: number) {
  return Math.round(n / 10) * 10;
}
