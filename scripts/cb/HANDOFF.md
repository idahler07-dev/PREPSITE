# College Board question bank: import handoff

For the agent or person who runs the database import. Read top to bottom.

## What is ready
| File | What | Count |
|---|---|---|
| scripts/cb/data/college-board-questions.jsonl | Text questions (Reading & Writing and math with text choices). Explanations and per-wrong-choice notes included. | 2,817 |
| scripts/cb/data/college-board-math-image-questions.jsonl | Math questions read from page pictures by an AI model. Flagged AI_UNREVIEWED. | 1,307 |
| scripts/cb/data/figure-map.json | Maps a question ID to its figure image files. | 425 questions, 445 figures |
| /mnt/project-files/cb-import/figures/ | The cropped figure PNGs named in figure-map.json. Not in git. | 445 files |

## Steps
1. Install dependencies and set DATABASE_URL in the environment. Never paste it in chat.
2. Find the admin user ID (users table). It is recorded as the rights confirmer.
3. Dry run: `pnpm cb:import --user-id <ID> --dry-run`
4. Import text questions: `pnpm cb:import --user-id <ID>`
5. Import math questions read from pictures: `pnpm cb:import-math --user-id <ID>`
6. Upload figure PNGs to storage and attach them. Not yet automated: the importer does not upload images. Use figure-map.json: each question's figures, file names as listed.
7. Check the review queue. Every question is a DRAFT. Nothing is published by the import.

## Review before publishing
- AI_UNREVIEWED: all math questions from pictures. A person must read and save each one.
- MISSING_ANSWER: 73+ questions had no answer key in the source. Enter the answer.
- MISSING_FIGURE: pages too cut off or blurry to read.
- Answer keys that look wrong when the math is checked: 841ef26c, 014edcb7, 1be8b6b2, 95ba2d09, d21270da, 75012ee7, a849f10b.

## Switch off
Set Source "College Board Question Bank" withdrawnAt to now. All its questions drop out of the site.

## Rights
Source material is College Board content. The site owner decided to include it as a separate, switchable source (Dec 11, 2026).
