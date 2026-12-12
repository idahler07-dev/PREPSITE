/** Application tracker: the steps every college application goes through. */
export const STEP_KINDS = [
  "FORM",
  "PERSONAL_ESSAY",
  "SUPPLEMENTS",
  "SAT_SENT",
  "ENGLISH_SENT",
  "SCHOOL_REPORT",
  "RECOMMENDATIONS",
  "AID_FORMS",
  "INTERVIEW",
  "SUBMITTED",
] as const;
export type StepKind = (typeof STEP_KINDS)[number];

export const STEP_STATES = ["NOT_STARTED", "IN_PROGRESS", "DONE", "NOT_NEEDED"] as const;
export type StepStateKey = (typeof STEP_STATES)[number];

export const APPLICATION_STATUSES = [
  "CONSIDERING",
  "APPLYING",
  "SUBMITTED",
  "ACCEPTED",
  "WAITLISTED",
  "DEFERRED",
  "REJECTED",
  "WITHDRAWN",
  "ENROLLED",
] as const;
export type ApplicationStatusKey = (typeof APPLICATION_STATUSES)[number];

export const DECISION_STATUSES: ApplicationStatusKey[] = ["ACCEPTED", "WAITLISTED", "DEFERRED", "REJECTED"];

/** Share of steps finished (not-needed steps don't count). 0–1. */
export function trackerProgress(steps: { kind: string; state: StepStateKey }[]): number {
  const byKind = new Map(steps.map((s) => [s.kind, s.state]));
  const relevant = STEP_KINDS.filter((k) => byKind.get(k) !== "NOT_NEEDED");
  if (relevant.length === 0) return 1;
  return relevant.filter((k) => byKind.get(k) === "DONE").length / relevant.length;
}
