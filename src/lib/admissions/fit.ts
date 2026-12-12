/**
 * Reach / Match / Safety for one college, from the student's SAT estimate and
 * the college's middle-50% SAT range and acceptance rate.
 *
 * - Acceptance under 15%: always Reach, whatever the score.
 * - Score below the 25th percentile: Reach.
 * - Score at or above the 75th percentile and acceptance of 50% or more: Safety.
 * - Score at or above the 75th percentile otherwise: Match.
 * - Score inside the middle 50%: Match, or Reach when acceptance is under 30%.
 * - No score or no SAT range: decided by acceptance rate alone
 *   (<30% Reach, <60% Match, else Safety); unknown → null.
 */
export type Fit = "REACH" | "MATCH" | "SAFETY";

export interface FitInput {
  score: number | null | undefined;
  sat25: number | null | undefined;
  sat75: number | null | undefined;
  acceptanceRate: number | null | undefined;
}

export function fitBand({ score, sat25, sat75, acceptanceRate: a }: FitInput): Fit | null {
  if (a != null && a < 0.15) return "REACH";
  if (score == null || sat25 == null || sat75 == null) {
    if (a == null) return null;
    return a < 0.3 ? "REACH" : a < 0.6 ? "MATCH" : "SAFETY";
  }
  if (score < sat25) return "REACH";
  if (score >= sat75) return a != null && a >= 0.5 ? "SAFETY" : "MATCH";
  return a != null && a < 0.3 ? "REACH" : "MATCH";
}

/** The band the student sees: their own override wins. */
export function shownFit(override: Fit | null | undefined, input: FitInput): Fit | null {
  return override ?? fitBand(input);
}

export type BalanceHint = "needSafety" | "needMatch" | "tooManyReach" | "balanced" | "empty";

/** A short hint about the shape of the list (at least 2 safeties and 2 matches is a common rule of thumb). */
export function balanceHint(bands: (Fit | null)[]): BalanceHint {
  const known = bands.filter((b): b is Fit => b !== null);
  if (known.length === 0) return "empty";
  const n = (f: Fit) => known.filter((b) => b === f).length;
  if (n("SAFETY") < 2) return "needSafety";
  if (n("MATCH") < 2) return "needMatch";
  if (n("REACH") > known.length / 2) return "tooManyReach";
  return "balanced";
}
