/**
 * Load the SAT Suite Question Bank index (IDs, section, domain, skill, difficulty; no question text).
 *
 *   pnpm official:import path/to/sat_question_bank_index.json
 *   pnpm official:import path/to/file.json --dry-run
 *
 * Safe to run again: rows are upserted by ID.
 */
import { readFileSync } from "node:fs";
import { scriptClient } from "./db";
import { parseOfficialIndex } from "../src/lib/official";

const db = scriptClient();
const file = process.argv.slice(2).find((a) => !a.startsWith("--"));
const dryRun = process.argv.includes("--dry-run");

async function main() {
  if (!file) throw new Error("Give the path to the question bank index JSON.");
  const { rows, rejected } = parseOfficialIndex(JSON.parse(readFileSync(file, "utf8")));
  console.log(`Rows: ${rows.length}. Rejected: ${rejected.length}.`);
  for (const r of rejected.slice(0, 20)) console.log(`  skipped ${r.id}: ${r.reason}`);
  if (dryRun) return;
  for (let i = 0; i < rows.length; i += 500) {
    const chunk = rows.slice(i, i + 500);
    await db.$transaction(chunk.map((r) => db.officialQuestionRef.upsert({ where: { id: r.id }, create: r, update: r })));
  }
  await db.auditLog.create({ data: { action: "official.import", entity: "OfficialQuestionRef", data: { rows: rows.length, rejected: rejected.length } } });
  console.log(`Imported ${rows.length} question references.`);
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
