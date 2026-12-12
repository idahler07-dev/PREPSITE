import { describe, expect, it } from "vitest";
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
    expect(activeItemHref("/practice", tabs)).toBeNull();
  });
});
