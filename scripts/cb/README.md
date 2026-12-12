# College Board question bank import

The question bank is College Board content. The text questions are in `scripts/cb/data/college-board-questions.jsonl` (2,817 questions with text choices, answers and explanations). The original PDFs are not in this repository.

1. `extract.py` (run with `python3 -I`) turns each PDF into JSONL plus one PNG per page region.
   `python3 -I scripts/cb/extract.py <pdf> RW|MATH <out.jsonl> <imgdir>`
2. `normalize.py` maps the College Board domain and skill names onto `src/lib/taxonomy.ts` keys.
3. `import-question-bank.ts` writes the questions as DRAFT rows under the source
   "College Board Question Bank". Its `withdrawnAt` switch hides all of them at once.

Load them with `pnpm cb:import --user-id <admin user id>` (needs DATABASE_URL). Dry run: add `--dry-run`.

Not done yet: uploading the question images (math figures) to storage, and the
correct answers for 81 math grid-in questions whose answer is only drawn as an image.
Those are flagged MISSING_ANSWER and must be entered by a reviewer before publishing.
