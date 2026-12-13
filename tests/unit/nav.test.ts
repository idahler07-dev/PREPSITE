import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { APP_NAV, itemPaths, MOVED_PATHS, navFor } from "@/config/navigation";
import { activeItemHref } from "@/lib/nav";

const tabs = [
  { href: "/colleges", match: ["/colleges/compare"] },
  { href: "/colleges/list", match: ["/colleges/rank"] },
  { href: "/deadlines" },
];

describe("activeItemHref", () => {
  it("picks the most specific tab when a parent path also matches", () => {
    expect(activeItemHref("/colleges/list", tabs)).toBe("/colleges/list");
    expect(activeItemHref("/colleges/rank", tabs)).toBe("/colleges/list");
  });
  it("falls back to the parent for its own sub-pages", () => {
    expect(activeItemHref("/colleges", tabs)).toBe("/colleges");
    expect(activeItemHref("/colleges/sample-lakeshore-college", tabs)).toBe("/colleges");
    expect(activeItemHref("/colleges/compare", tabs)).toBe("/colleges");
  });
  it("returns null when nothing matches", () => {
    expect(activeItemHref("/sat/practice", tabs)).toBeNull();
  });
});


/** Is there a page for this address in any route group, e.g. /sat/plan → src/app/(app)/sat/plan/page.tsx? */
function pageExists(href: string) {
  const app = path.join(process.cwd(), "src/app");
  const groups = ["", ...readdirSync(app).filter((d) => d.startsWith("("))];
  return groups.some((g) => existsSync(path.join(app, g, href, "page.tsx")));
}

describe("app navigation", () => {
  const items = APP_NAV.flatMap((s) => s.items);
  const links = items.flatMap((i) => [i, ...(i.tabs ?? [])]);
  const main = APP_NAV.find((s) => s.key === "main")!.items;

  it("links only to pages that exist", () => {
    for (const l of links) expect(pageExists(l.href), l.href).toBe(true);
  });
  it("gives every item its own address", () => {
    const hrefs = items.map((i) => i.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
  it("starts each item's tabs with the item's own page", () => {
    for (const i of items) if (i.tabs) expect(i.tabs[0]?.href, i.href).toBe(i.href);
  });
  it("keeps the menu short: five main items, admissions first, SAT after", () => {
    expect(main.map((i) => i.href)).toEqual(["/home", "/colleges", "/applications", "/sat", "/counselor"]);
    for (const i of items) expect((i.tabs ?? []).length, i.href).toBeLessThanOrEqual(6);
  });
  it("puts every SAT page under /sat", () => {
    const sat = main.find((i) => i.href === "/sat")!;
    for (const p of itemPaths(sat).filter((p) => p !== "/attempts")) expect(p === "/sat" || p.startsWith("/sat/"), p).toBe(true);
  });
  it("hides role-only pages from other students, and the AI counselor when the AI is off", () => {
    const hrefs = (a: Parameters<typeof navFor>[0]) => navFor(a).flatMap((s) => s.items.map((i) => i.href));
    const student = hrefs({ owner: false, reviewer: false, ai: false });
    expect(student).not.toContain("/manage");
    expect(student).not.toContain("/reviews");
    expect(student).not.toContain("/counselor");
    expect(hrefs({ owner: true, reviewer: false, ai: true })).toContain("/manage");
    expect(hrefs({ owner: false, reviewer: false, ai: true })).toContain("/counselor");
  });
  it("redirects every old address to a page that exists, and no old address still has a page", () => {
    for (const m of MOVED_PATHS) {
      expect(pageExists(m.to), m.to).toBe(true);
      expect(pageExists(m.from), m.from).toBe(false);
    }
  });
  it("picks the right item for nested pages", () => {
    const all = items.map((i) => ({ href: i.href, match: itemPaths(i) }));
    expect(activeItemHref("/sat/progress/history", all)).toBe("/sat");
    expect(activeItemHref("/sat/diagnostic", all)).toBe("/sat");
    expect(activeItemHref("/colleges/rank", all)).toBe("/colleges");
    expect(activeItemHref("/colleges/sample-lakeshore-college", all)).toBe("/colleges");
    expect(activeItemHref("/deadlines", all)).toBe("/applications");
    expect(activeItemHref("/essays/brainstorm", all)).toBe("/applications");
    expect(activeItemHref("/settings/billing", all)).toBe("/settings");
    expect(activeItemHref("/attempts/abc", all)).toBe("/sat");
  });
  it("lights the right tab inside an item", () => {
    const tabsOf = (href: string) => items.find((i) => i.href === href)!.tabs!;
    expect(activeItemHref("/sat/question-bank", tabsOf("/sat"))).toBe("/sat/practice");
    expect(activeItemHref("/sat/diagnostic", tabsOf("/sat"))).toBe("/sat/tests");
    expect(activeItemHref("/sat/progress/history", tabsOf("/sat"))).toBe("/sat/progress");
    expect(activeItemHref("/colleges/rank", tabsOf("/colleges"))).toBe("/colleges/list");
    expect(activeItemHref("/colleges/discover", tabsOf("/colleges"))).toBe("/colleges");
    expect(activeItemHref("/essays/brainstorm", tabsOf("/applications"))).toBe("/essays");
  });
});
