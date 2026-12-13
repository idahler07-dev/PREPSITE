/**
 * The signed-in app's navigation, in one place. The sidebar (with each item's
 * pages nested under it), the phone tab bar and ☰ menu, the account menu and
 * its tabs, and the command palette are all
 * built from this list, so a page is added or moved here once.
 *
 * Structure (two levels, never three). Admissions is the main goal, so it comes first:
 *   Home          the admissions dashboard
 *   Colleges      Search, My list, Compare
 *   Applications  Overview, Deadlines, Essays, Financial aid
 *   SAT           Overview, Study plan, Practice, Tests, Review, Progress
 *   AI counselor  only when the AI is switched on
 * The same items are the sidebar on desktop (and from ☰ on phones) and the bottom
 * tabs on phones; an item's `tabs` are nested under it in the sidebar.
 * Account pages (Settings and its tabs, Plan and payments, role-only pages) live
 * in the avatar menu, not the sidebar.
 *
 * Pages reached from inside another page (Discover, Rank, Brainstorm, Question
 * bank, Diagnostic, History) are listed as a tab's `match`, so the right tab
 * stays lit there.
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
  | "goal"
  | "notifications"
  | "billing"
  | "reviews"
  | "admin";

export interface NavLinkDef {
  key: NavIcon;
  href: string;
  /** Key under "nav" in messages/en.json. */
  label: NavLabel;
  /** Other paths that count as this link (sub-pages without their own tab). */
  match?: string[];
}

export interface NavItemDef extends NavLinkDef {
  /** Pages inside this item, nested under it in the sidebar (account pages: tabs). The first is the item's own page. */
  tabs?: NavLinkDef[];
  /** Only for these roles. */
  role?: "owner" | "reviewer";
  /** Only when the AI is switched on. */
  needsAi?: boolean;
  /** Shorter label for the phone tab bar. */
  short?: NavLabel;
}

export interface NavSectionDef {
  /** main: the sidebar and phone tabs. account: the avatar menu. */
  key: "main" | "account";
  items: NavItemDef[];
}

export const APP_NAV: NavSectionDef[] = [
  {
    key: "main",
    items: [
      { key: "home", href: "/home", label: "home", match: ["/onboarding"] },
      {
        key: "colleges",
        href: "/colleges",
        label: "colleges",
        tabs: [
          { key: "colleges", href: "/colleges", label: "collegeSearch", match: ["/colleges/discover"] },
          { key: "list", href: "/colleges/list", label: "myList", match: ["/colleges/rank"] },
          { key: "compare", href: "/colleges/compare", label: "compare" },
        ],
      },
      {
        key: "applications",
        href: "/applications",
        label: "applications",
        short: "apply",
        tabs: [
          { key: "applications", href: "/applications", label: "overview" },
          { key: "deadlines", href: "/deadlines", label: "deadlines" },
          { key: "essays", href: "/essays", label: "essays", match: ["/essays/brainstorm"] },
          { key: "aid", href: "/aid", label: "aid" },
        ],
      },
      {
        key: "sat",
        href: "/sat",
        label: "sat",
        tabs: [
          { key: "sat", href: "/sat", label: "overview" },
          { key: "plan", href: "/sat/plan", label: "studyPlan" },
          { key: "practice", href: "/sat/practice", label: "practice", match: ["/sat/question-bank", "/attempts"] },
          { key: "tests", href: "/sat/tests", label: "tests", match: ["/sat/diagnostic"] },
          { key: "review", href: "/sat/review", label: "review" },
          { key: "progress", href: "/sat/progress", label: "progress" },
        ],
      },
      { key: "counselor", href: "/counselor", label: "counselor", short: "ai", needsAi: true },
    ],
  },
  {
    key: "account",
    items: [
      {
        key: "settings",
        href: "/settings",
        label: "settings",
        tabs: [
          { key: "settings", href: "/settings", label: "profile" },
          { key: "goal", href: "/settings/sat", label: "satGoal" },
          { key: "notifications", href: "/settings/preferences", label: "preferences" },
          { key: "billing", href: "/settings/billing", label: "billing" },
        ],
      },
      { key: "reviews", href: "/reviews", label: "reviews", role: "reviewer" },
      { key: "admin", href: "/manage", label: "manage", role: "owner" },
    ],
  },
];

export interface NavAccess {
  owner: boolean;
  reviewer: boolean;
  /** Is the AI switched on (an Anthropic key is set)? */
  ai: boolean;
}

/** The items a user sees: role-only items and the AI counselor (when it is off) removed, empty sections dropped. */
export function navFor(access: NavAccess): NavSectionDef[] {
  return APP_NAV.map((s) => ({
    ...s,
    items: s.items.filter((i) => (!i.role || (i.role === "owner" ? access.owner : access.reviewer)) && (!i.needsAi || access.ai)),
  })).filter((s) => s.items.length > 0);
}

/** Every path that belongs to an item: its own, its matches and its tabs'. */
export function itemPaths(item: NavItemDef): string[] {
  return [item.href, ...(item.match ?? []), ...(item.tabs ?? []).flatMap((t) => [t.href, ...(t.match ?? [])])];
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
  { from: "/vocab", to: "/sat" },
  { from: "/sat/vocab", to: "/sat" },
  { from: "/analytics", to: "/sat/progress" },
  { from: "/history", to: "/sat/progress/history" },
  { from: "/billing", to: "/settings/billing" },
  { from: "/resources", to: "/" },
];
