"""Map College Board domain/skill text onto taxonomy keys.
Usage: python3 -I scripts/cb/normalize.py <rw.jsonl> <math.jsonl> <out.jsonl>"""
import json, re, sys, collections

SKILLS = {
    "crosstextconnections": "CROSS_TEXT_CONNECTIONS", "textstructureandpurpose": "TEXT_STRUCTURE_AND_PURPOSE",
    "wordsincontext": "WORDS_IN_CONTEXT", "rhetoricalsynthesis": "RHETORICAL_SYNTHESIS", "transitions": "TRANSITIONS",
    "centralideasanddetails": "CENTRAL_IDEAS_AND_DETAILS", "inferences": "INFERENCES", "boundaries": "BOUNDARIES",
    "formstructureandsense": "FORM_STRUCTURE_AND_SENSE",
    "nonlinearfunctions": "NONLINEAR_FUNCTIONS", "linearfunctions": "LINEAR_FUNCTIONS",
    "nonlinearequationsinonevariableandsystems": "NONLINEAR_EQUATIONS_AND_SYSTEMS",
    "linearequationsintwovariables": "LINEAR_EQUATIONS_TWO_VARIABLES",
    "systemsoftwolinearequations": "SYSTEMS_OF_LINEAR_EQUATIONS",
    "equivalentexpressions": "EQUIVALENT_EXPRESSIONS", "linearequationsinonevariable": "LINEAR_EQUATIONS_ONE_VARIABLE",
    "areaandvolume": "AREA_AND_VOLUME", "linesangles": "LINES_ANGLES_TRIANGLES", "ratios": "RATIOS_RATES_PROPORTIONS_UNITS",
    "percentages": "PERCENTAGES", "onevariabledata": "ONE_VARIABLE_DATA", "twovariabledata": "TWO_VARIABLE_DATA",
    "linearinequalities": "LINEAR_INEQUALITIES", "righttriangles": "RIGHT_TRIANGLES_AND_TRIGONOMETRY", "circles": "CIRCLES",
    "probability": "PROBABILITY", "inferencefromsample": "INFERENCE_FROM_SAMPLES",
    "evaluatingstatistical": "EVALUATING_STATISTICAL_CLAIMS",
}


def norm(s):
    return re.sub(r"[^a-z]", "", s.lower())


def main(rw, math, out):
    kept, unmapped = [], collections.Counter()
    for fn in (rw, math):
        for line in open(fn):
            r = json.loads(line)
            n = norm(r["skill_text"])
            skill = next((v for k, v in SKILLS.items() if n.startswith(k)), None)
            if skill is None and n.startswith("commandofevidence"):
                visual = bool(r["images"]) and re.search(r"graph|table|chart|data|model|scatter|histogram", r["stem"], re.I)
                skill = "COMMAND_OF_EVIDENCE_QUANTITATIVE" if visual else "COMMAND_OF_EVIDENCE_TEXTUAL"
            if skill is None:
                unmapped[r["skill_text"]] += 1
                continue
            r["skill"] = skill
            r["type"] = "MCQ" if len(r["choices"]) == 4 else "SPR"
            r["needs_image"] = bool(r["images"]) and r["section"] == "MATH"
            kept.append(r)
    with open(out, "w") as f:
        for r in kept:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
    print("kept", len(kept), "unmapped", dict(unmapped))


if __name__ == "__main__":
    main(*sys.argv[1:4])
