/** Kinds of application requirements a college page lists. */
export const REQUIREMENT_KINDS = [
  "COMMON_APP",
  "COALITION_APP",
  "OWN_APP",
  "PERSONAL_ESSAY",
  "SUPPLEMENTS",
  "TEACHER_RECS",
  "COUNSELOR_REC",
  "SAT_ACT",
  "ENGLISH_TEST",
  "TRANSCRIPT",
  "INTERVIEW",
  "PORTFOLIO",
  "FINANCIAL_CERT",
  "CSS_PROFILE",
  "APP_FEE",
] as const;
export type RequirementKind = (typeof REQUIREMENT_KINDS)[number];

export const ROUND_KINDS = ["EARLY_DECISION", "EARLY_DECISION_2", "EARLY_ACTION", "RESTRICTIVE_EARLY_ACTION", "REGULAR", "ROLLING"] as const;
export type RoundKindKey = (typeof ROUND_KINDS)[number];
