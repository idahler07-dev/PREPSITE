"""Extract College Board question bank PDFs into JSONL + question images.
Usage: python3 -I extract.py <pdf> <section RW|MATH> <out.jsonl> <imgdir>
One question starts on each page whose text begins with 'Question ID:'.
Continuation pages (no header) belong to the question before them."""
import sys, re, json, os
import pymupdf

pdf, section, out_path, img_dir = sys.argv[1:5]
DOMAIN_MAP = {
    "Information and Ideas": "INFORMATION_AND_IDEAS", "Craft and Structure": "CRAFT_AND_STRUCTURE",
    "Expression of Ideas": "EXPRESSION_OF_IDEAS", "Standard English Conventions": "STANDARD_ENGLISH_CONVENTIONS",
    "Algebra": "ALGEBRA", "Advanced Math": "ADVANCED_MATH",
    "Problem-Solving and Data Analysis": "PROBLEM_SOLVING_AND_DATA_ANALYSIS",
    "Geometry and Trigonometry": "GEOMETRY_AND_TRIGONOMETRY",
}
DIFF = {"Easy": "EASY", "Medium": "MEDIUM", "Hard": "HARD"}
LABELS = ("Assessment", "Test", "Domain", "Skill", "Difficulty")

doc = pymupdf.open(pdf)
# group pages into questions
questions = []
for pi in range(len(doc)):
    text = doc[pi].get_text()
    m = re.search(r"Question ID:\s*([0-9a-f]{8})", text)
    if m:
        questions.append({"id": m.group(1), "pages": [pi]})
    elif questions:
        questions[-1]["pages"].append(pi)
    else:
        raise SystemExit(f"page {pi} has no header before it")

def find_y(page, label):
    hits = page.search_for(label)
    return hits[0].y0 if hits else None

out = open(out_path, "w")
stats = {"n": 0, "no_domain": 0, "no_correct": 0, "missing_stem": 0}
for q in questions:
    rows = {}
    stem_parts, rationale_parts, img_paths = [], [], []
    first = doc[q["pages"][0]]
    header_lines = first.get_text("text").split("\n")
    # header values: the 5 header cells after labels; pdf text ordering is stable
    lines = [l.strip() for l in header_lines]
    # domain/skill/difficulty from header block
    def cell(label):
        i = lines.index(label) if label in lines else -1
        return i
    # simple approach: take header row text by y band
    band = [b for b in first.get_text("dict")["blocks"]]
    cells = {}
    for b in band:
        for l in b.get("lines", []):
            t = "".join(s["text"] for s in l["spans"]).strip()
            y = l["bbox"][1]
            if 80 <= y <= 100:
                x = l["bbox"][0]
                key = "test" if 130 < x < 250 else "domain" if 250 < x < 365 else "skill" if 365 < x < 480 else "difficulty" if x >= 480 else "assessment"
                cells[key] = (cells.get(key, "") + " " + t).strip()
    domain_txt = cells.get("domain", "")
    skill_txt = cells.get("skill", "")
    diff_txt = cells.get("difficulty", "").split()[0] if cells.get("difficulty") else ""
    # full text of the question block
    full = []
    phase = "pre"  # pre -> question -> answer -> rationale
    import subprocess
    for pi in q["pages"]:
        raw = subprocess.run(["pdftotext", "-raw", "-f", str(pi + 1), "-l", str(pi + 1), pdf, "-"], capture_output=True, text=True).stdout
        for t in raw.split("\n"):
            t = t.strip()
            if True:
                if not t:
                    continue
                if t == "Question" and phase == "pre":
                    phase = "question"; continue
                if t.startswith("Correct Answer") and phase in ("question", "answer"):
                    phase = "rationale"; full.append(("CORRECT", t)); continue
                if t == "Answer" and phase == "question":
                    phase = "answer"; continue
                if t == "Rationale":
                    phase = "rationale"; continue
                if phase == "question" or phase == "answer":
                    if phase == "question" or phase == "answer":
                        full.append((phase, t))
                if phase == "rationale":
                    rationale_parts.append(t)
    correct = None
    stem_lines, choices = [], {}
    cur = None
    for ph, t in full:
        if ph == "CORRECT":
            m = re.search(r"Correct Answer:\s*(.+)", t)
            if m: correct = m.group(1).strip()
            continue
        if ph == "answer":
            m = re.match(r"^([ABCD])\.\s*(.*)$", t)
            if m:
                cur = m.group(1); choices[cur] = m.group(2); continue
            if cur and t not in ("",):
                choices[cur] = (choices[cur] + " " + t).strip()
        elif ph == "question":
            stem_lines.append(t)
    # SPR: no choices; correct answer may be a number
    stem = " ".join(stem_lines).strip()
    # render question region images (needed for math, harmless for RW)
    for pi in q["pages"]:
        page = doc[pi]
        top = 0
        if pi == q["pages"][0]:
            y = find_y(page, "Question"); top = (y or 110) - 4
        bottom = page.rect.height - 20
        yc = find_y(page, "Correct Answer")
        if yc is not None:
            bottom = yc - 2
        else:
            yr = find_y(page, "Rationale")
            if yr is not None: bottom = yr - 2
        if bottom - top < 10: continue
        clip = pymupdf.Rect(0, top, page.rect.width, bottom)
        name = f"{q['id']}-p{pi}.png"
        page.get_pixmap(dpi=150, clip=clip).save(os.path.join(img_dir, name))
        img_paths.append(name)
    dom_key = DOMAIN_MAP.get(domain_txt.replace("\n", " ").strip())
    if dom_key is None:
        # domain text may be split over lines ("Problem-Solving and" + "Data Analysis")
        for k, v in DOMAIN_MAP.items():
            if domain_txt and k.startswith(domain_txt.split(" ")[0]) and k.split(" ")[-1] in domain_txt:
                dom_key = v
    rec = {
        "cb_id": q["id"], "section": section, "domain_text": domain_txt, "domain": dom_key,
        "skill_text": skill_txt, "difficulty": DIFF.get(diff_txt), "pages": [p + 1 for p in q["pages"]],
        "stem": stem, "choices": [{"key": k, "text": v} for k, v in sorted(choices.items())],
        "correct": correct, "rationale": " ".join(rationale_parts).strip(), "images": img_paths,
    }
    if dom_key is None: stats["no_domain"] += 1
    if correct is None: stats["no_correct"] += 1
    if not stem and not img_paths: stats["missing_stem"] += 1
    stats["n"] += 1
    out.write(json.dumps(rec, ensure_ascii=False) + "\n")
out.close()
print(json.dumps(stats))
