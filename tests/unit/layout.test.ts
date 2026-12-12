import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";

/**
 * Layout rule from the master plan: a page header's description is one short line.
 * Long explanations belong in the page body, in help text next to the field they explain, or nowhere.
 * Marketing copy (landing hero, SEO metadata) is outside this rule.
 */
const MAX = 90;
const KEYS = new Set(["description", "subtitle", "intro"]);
const SKIP = [/^metadata\./, /^home\./, /^lp\./, /^dashboard\.scoreEntry\./];

function* strings(node: unknown, path: string[] = []): Generator<[string, string]> {
  if (typeof node === "string") yield [path.join("."), node];
  else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) yield* strings(v, [...path, k]);
}

describe("page header copy", () => {
  it(`keeps every page description to one line (${MAX} characters or fewer)`, () => {
    const long = [...strings(en)]
      .filter(([key]) => KEYS.has(key.split(".").at(-1) ?? "") && !SKIP.some((r) => r.test(key)))
      .filter(([, value]) => value.replace(/\{[^}]+\}/g, "99").length > MAX)
      .map(([key, value]) => `${key} (${value.length})`);
    expect(long).toEqual([]);
  });
});
