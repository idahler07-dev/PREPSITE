/** "Paste a list": match free text lines to college names. */
export function normalizeName(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/\b(the|of|at)\b/g, " ")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\buniv\b/g, "university")
    .replace(/\s+/g, " ")
    .trim();
}

export function pasteLines(text: string): string[] {
  return text
    .split(/\r?\n|;|,(?![^(]*\))/)
    .map((l) => l.replace(/^\s*(\d+[.)]|[-*•])\s*/, "").trim())
    .filter((l) => l.length >= 2)
    .slice(0, 60);
}

export interface NameRow {
  id: string;
  name: string;
}

/** Best match for one line: exact normalized name, then starts-with, then all words contained. */
export function matchCollege(line: string, colleges: NameRow[]): NameRow | null {
  const q = normalizeName(line);
  if (!q) return null;
  const norm = colleges.map((c) => ({ c, n: normalizeName(c.name) }));
  const exact = norm.find((x) => x.n === q);
  if (exact) return exact.c;
  const starts = norm.filter((x) => x.n.startsWith(q));
  if (starts.length === 1) return starts[0]!.c;
  const words = q.split(" ");
  const all = norm.filter((x) => words.every((w) => x.n.split(" ").includes(w)));
  if (all.length >= 1) return all.sort((a, b) => a.n.length - b.n.length)[0]!.c;
  return null;
}
