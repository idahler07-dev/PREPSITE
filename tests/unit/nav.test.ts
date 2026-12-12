import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { APP_NAV, MOVED_PATHS, navForRoles, PHONE_TABS, sectionPaths } from "@/config/navigation";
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
  const links = APP_NAV.flatMap((s) => s.items.flatMap((i) => [i, ...(i.tabs ?? [])]));

  it("links only to pages that exist", () => {
    for (const l of [...links, ...PHONE_TABS]) expect(pageExists(l.href), l.href).toBe(true);
  });
  it("gives every item its own address", () => {
    const hrefs = APP_NAV.flatMap((s) => s.items.map((i) => i.href));
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
  it("starts each item's tabs with the item's own page", () => {
    for (const i of APP_NAV.flatMap((s) => s.items)) if (i.tabs) expect(i.tabs[0]?.href, i.href).toBe(i.href);
  });
  it("puts every SAT page under /sat", () => {
    const sat = APP_NAV.find((s) => s.key === "sat")!;
    for (const p of sectionPaths(sat).filter((p) => p !== "/attempts")) expect(p === "/sat" || p.startsWith("/sat/"), p).toBe(true);
  });
  it("hides role-only pages from other students", () => {
    const hrefs = navForRoles({ owner: false, reviewer: false }).flatMap((s) => s.items.map((i) => i.href));
    expect(hrefs).not.toContain("/manage");
    expect(hrefs).not.toContain("/reviews");
    const owner = navForRoles({ owner: true, reviewer: false }).flatMap((s) => s.items.map((i) => i.href));
    expect(owner).toContain("/manage");
  });
  it("has five phone tabs", () => {
    expect(PHONE_TABS).toHaveLength(5);
  });
  it("redirects every old address to a page that exists, and no old address still has a page", () => {
    for (const m of MOVED_PATHS) {
      expect(pageExists(m.to), m.to).toBe(true);
      expect(pageExists(m.from), m.from).toBe(false);
    }
  });
  it("picks the most specific item for nested pages", () => {
    const items = APP_NAV.flatMap((s) => s.items).map((i) => ({ href: i.href, match: [...(i.match ?? []), ...(i.tabs ?? []).map((t) => t.href)] }));
    expect(activeItemHref("/sat/progress/history", items)).toBe("/sat/progress");
    expect(activeItemHref("/sat/diagnostic", items)).toBe("/sat/tests");
    expect(activeItemHref("/colleges/rank", items)).toBe("/colleges/list");
    expect(activeItemHref("/colleges/sample-lakeshore-college", items)).toBe("/colleges");
    expect(activeItemHref("/settings/billing", items)).toBe("/settings/billing");
    expect(activeItemHref("/attempts/abc", items)).toBe("/sat/practice");
    expect(activeItemHref("/sat", items)).toBe("/sat");
    expect(activeItemHref("/sat/vocab", items)).toBe("/sat/vocab");
  });
  it("puts admissions first, then SAT prep as its own section", () => {
    const keys = APP_NAV.map((s) => s.key);
    expect(keys.slice(0, 3)).toEqual(["main", "admissions", "sat"]);
    expect(PHONE_TABS.map((t) => t.href)).toEqual(["/home", "/colleges", "/essays", "/sat", "/counselor"]);
  });
});
