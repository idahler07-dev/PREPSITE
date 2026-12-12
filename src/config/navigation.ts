/**
 * The signed-in app's navigation, in one place. The sidebar, the phone tab bar
 * and menu, the tabs inside a page and the command palette are all built from
 * this list, so a page is added or moved here once.
 *
 * Structure (two levels, never three). Admissions is the main goal, so it comes first:
 *   Home (the admissions dashboard)
 *   Admissions: Colleges, My list, Deadlines, Essays, Applications, Financial aid
 *   SAT prep:   Overview, Study plan, Practice, Practice tests, Review, Question bank, Vocabulary, Progress
 *   AI counselor
 *   Account (sidebar foot): Settings, Plan and billing, then role-only pages
 * A page's own sub-pages show as tabs under the top bar (e.g. Progress: Overview, History).
 *
 * Labels are keys in messages/en.json under "nav".
 */
import type messages from "../../messages/en.json";

export type NavLabel = keyof (typeof messages)["nav"];

export type NavIcon =
  | "home"
  | "sat"
  | "plan"
  | "practice"
  | "tests"
  | "diagnostic"
  | "review"
  | "bank"
  | "official"
  | "vocab"
  | "progress"
  | "history"
  | "colleges"
  | "discover"
  | "compare"
  | "list"
  | "rank"
  | "deadlines"
  | "essays"
  | "brainstorm"
  | "applications"
  | "aid"
  | "counselor"
  | "settings"
  | "billing"
  | "reviews"
  | "admin"
  | "resources";

export interface NavLinkDef {
  key: NavIcon;
  href: string;
  /** Key under "nav" in messages/en.json. */
  label: NavLabel;
  /** Other paths that count as this link (sub-pages without their own tab). */
  match?: string[];
}

export interface NavItemDef extends NavLinkDef {
  /** Pages inside this item, shown as tabs under the top bar. The first is the item's own page. */
  tabs?: NavLinkDef[];
  /** Only for these roles. */
  role?: "owner" | "reviewer";
}

export interface NavSectionDef {
  key: "main" | "sat" | "admissions" | "assistant" | "account";
  /** Heading shown above the group; none for the ungrouped top and AI items. */
  label?: NavLabel;
  items: NavItemDef[];
}

export const APP_NAV: NavSectionDef[] = [
  {
    key: "main",
    items: [{ key: "home", href: "/home", label: "home", match: ["/onboarding"] }],
  },
  {
    key: "admissions",
    label: "admissions",
    items: [
      {
        key: "colleges",
        href: "/colleges",
        label: "colleges",
        tabs: [
          { key: "colleges", href: "/colleges", label: "collegeSearch" },
          { key: "discover", href: "/colleges/discover", label: "discover" },
          { key: "compare", href: "/colleges/compare", label: "compare" },
        ],
      },
      {
        key: "list",
        href: "/colleges/list",
        label: "myList",
        tabs: [
          { key: "list", href: "/colleges/list", label: "myList" },
          { key: "rank", href: "/colleges/rank", label: "rank" },
        ],
      },
      { key: "deadlines", href: "/deadlines", label: "deadlines" },
      {
        key: "essays",
        href: "/essays",
        label: "essays",
        tabs: [
          { key: "essays", href: "/essays", label: "myEssays" },
          { key: "brainstorm", href: "/essays/brainstorm", label: "brainstorm" },
        ],
      },
      { key: "applications", href: "/applications", label: "applications" },
      { key: "aid", href: "/aid", label: "aid" },
    ],
  },
  {
    key: "sat",
    label: "satPrep",
    items: [
      { key: "sat", href: "/sat", label: "overview" },
      { key: "plan", href: "/sat/plan", label: "studyPlan" },
      { key: "practice", href: "/sat/practice", label: "practice", match: ["/attempts"] },
      {
        key: "tests",
        href: "/sat/tests",
        label: "practiceTests",
        tabs: [
          { key: "tests", href: "/sat/tests", label: "fullTests" },
          { key: "diagnostic", href: "/sat/diagnostic", label: "diagnostic" },
        ],
      },
      { key: "review", href: "/sat/review", label: "review" },
      {
        key: "bank",
        href: "/sat/question-bank",
        label: "questionBank",
        tabs: [
          { key: "bank", href: "/sat/question-bank", label: "allQuestions" },
          { key: "official", href: "/sat/question-bank/official", label: "officialIds" },
        ],
      },
      { key: "vocab", href: "/sat/vocab", label: "vocab" },
      {
        key: "progress",
        href: "/sat/progress",
        label: "progress",
        tabs: [
          { key: "progress", href: "/sat/progress", label: "overview" },
          { key: "history", href: "/sat/progress/history", label: "history" },
        ],
      },
    ],
  },
  {
    key: "assistant",
    items: [{ key: "counselor", href: "/counselor", label: "counselor" }],
  },
  {
    key: "account",
    label: "account",
    items: [
      { key: "settings", href: "/settings", label: "settings" },
      { key: "billing", href: "/settings/billing", label: "billing" },
      { key: "reviews", href: "/reviews", label: "reviews", role: "reviewer" },
      { key: "admin", href: "/manage", label: "manage", role: "owner" },
    ],
  },
];

/** Phones: five tabs at the bottom. Each one is active for the pages of its section. */
export const PHONE_TABS: (NavLinkDef & { section?: NavSectionDef["key"] })[] = [
  { key: "home", href: "/home", label: "home", match: ["/onboarding"] },
  { key: "colleges", href: "/colleges", label: "colleges", match: ["/deadlines", "/applications", "/aid"] },
  { key: "essays", href: "/essays", label: "essays" },
  { key: "sat", href: "/sat", label: "sat", section: "sat" },
  { key: "counselor", href: "/counselor", label: "ai" },
];

/** The sections a user sees: role-only items removed, empty sections dropped. */
export function navForRoles(roles: { owner: boolean; reviewer: boolean }): NavSectionDef[] {
  return APP_NAV.map((s) => ({
    ...s,
    items: s.items.filter((i) => !i.role || (i.role === "owner" ? roles.owner : roles.reviewer)),
  })).filter((s) => s.items.length > 0);
}

/** Every path that belongs to a section, for "is this section active" checks. */
export function sectionPaths(section: NavSectionDef): string[] {
  return section.items.flatMap((i) => [i.href, ...(i.match ?? []), ...(i.tabs ?? []).flatMap((t) => [t.href, ...(t.match ?? [])])]);
}

/** Old addresses (before SAT pages moved under /sat) and where they live now. Used by next.config redirects. */
export const MOVED_PATHS: { from: string; to: string; exact?: boolean }[] = [
  { from: "/dashboard", to: "/home" },
  { from: "/plan", to: "/sat/plan" },
  { from: "/practice", to: "/sat/practice" },
  { from: "/mocks", to: "/sat/tests" },
  { from: "/diagnostic", to: "/sat/diagnostic" },
  { from: "/review", to: "/sat/review" },
  { from: "/question-bank", to: "/sat/question-bank" },
  { from: "/vocab", to: "/sat/vocab" },
  { from: "/analytics", to: "/sat/progress" },
  { from: "/history", to: "/sat/progress/history" },
  { from: "/billing", to: "/settings/billing" },
];
