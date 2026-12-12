/**
 * Import the College Board question bank export (normalized JSONL, see
 * scripts/cb/README.md) as a separate, switchable source.
 *
 *   pnpm tsx scripts/cb/import-question-bank.ts <normalized.jsonl> --user-id <id> [--dry-run]
 *
 * All questions land as DRAFT with origin IMPORTED. Turning the source off
 * (Source.withdrawnAt) hides every question from it. Safe to re-run: questions
 * are matched by their code ("CB-<section>-<College Board id>") and skipped if present.
 *
 * Two data files: college-board-questions.jsonl (text read from the PDF) and
 * college-board-math-image-questions.jsonl (math read from page images by an AI
 * model; flagged AI_UNREVIEWED so a person checks each one before publishing).
 */
import { readFileSync } from "node:fs";
import { scriptClient } from "../db";
import { Prisma } from "../../src/generated/prisma/client";

const db = scriptClient();
const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--") && a !== args[args.indexOf("--user-id") + 1]);
const dryRun = args.includes("--dry-run");
const userIdArg = args[args.indexOf("--user-id") + 1];

const SOURCE_NAME = "College Board Question Bank";

interface Row {
  cb_id: string;
  section: "RW" | "MATH";
  domain: string;
  skill: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  type: "MCQ" | "SPR";
  stem: string;
  choices: { key: string; text: string }[];
  correct: string | null;
  explanation: string;
  wrong: Partial<Record<"A" | "B" | "C" | "D", string>>;
  ai_transcribed?: boolean;
  unreadable?: boolean;
}

async function main() {
  if (!file) throw new Error("Give the path to normalized.jsonl");
  if (!userIdArg && !dryRun) throw new Error("Give --user-id of the admin who confirms the source rights");
  const rows: Row[] = readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  console.log(`Rows: ${rows.length}`);
  if (dryRun) return;

  let source = await db.source.findFirst({ where: { name: SOURCE_NAME } });
  if (!source) {
    source = await db.source.create({
      data: {
        name: SOURCE_NAME,
        owner: "College Board (Digital SAT question bank export)",
        notes: "Separate, switchable source. Set withdrawnAt to hide all of its questions.",
        rightsStatement: "Imported from the College Board question bank export supplied by the site owner. Rights confirmed by the site owner.",
        rightsConfirmedById: userIdArg,
        rightsConfirmedAt: new Date(),
      },
    });
  }
  const sourceId = source.id;

  let created = 0;
  let skipped = 0;
  for (const r of rows) {
    const code = `CB-${r.section}-${r.cb_id}`;
    if (await db.question.findUnique({ where: { code } })) {
      skipped++;
      continue;
    }
    const flags: string[] = [];
    if (r.correct === null) flags.push("MISSING_ANSWER");
    // Math questions read from page images by an AI model must be checked by a person before publishing.
    if (r.ai_transcribed) flags.push("AI_UNREVIEWED");
    if (r.unreadable) flags.push("MISSING_FIGURE");
    const choices = r.type === "MCQ" ? r.choices : undefined;
    await db.$transaction(async (tx) => {
      const q = await tx.question.create({
        data: {
          code,
          section: r.section === "RW" ? "RW" : "MATH",
          domain: r.domain,
          skill: r.skill,
          difficulty: r.difficulty,
          type: r.type,
          stem: r.stem,
          choices: (choices ?? undefined) as Prisma.InputJsonValue | undefined,
          correctAnswers: r.correct ? [r.correct] : [],
          explanation: r.explanation || null,
          wrongChoiceRationales: Object.keys(r.wrong).length ? (r.wrong as Prisma.InputJsonValue) : undefined,
          tags: ["college-board"],
          status: "DRAFT",
          origin: "IMPORTED",
          flags: [...new Set(flags)].sort(),
          fingerprint: "",
          sourceId,
          sourceRef: r.cb_id,
          importedAt: new Date(),
          importedById: userIdArg ?? null,
          createdById: userIdArg ?? null,
        },
      });
      await tx.questionVersion.create({
        data: {
          questionId: q.id,
          version: 1,
          snapshot: { code, stem: q.stem, correctAnswers: q.correctAnswers },
          editedById: userIdArg ?? null,
          changeNote: `imported from College Board bank (${r.cb_id})`,
        },
      });
    });
    created++;
  }
  console.log(`Created ${created}. Already present ${skipped}.`);
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
