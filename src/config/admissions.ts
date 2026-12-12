/**
 * Admissions limits and switches. The numbers are placeholders until prices and
 * free limits are decided (see the Caliber master plan, "Open items").
 */
export const ADMISSIONS_LIMITS = {
  /** Colleges on the list for free accounts (plan: 5). */
  freeListSize: 5,
  /** Colleges on the list for paid accounts. */
  paidListSize: 40,
  /** AI essay feedback runs per week, free / paid. */
  essayFeedbackPerWeek: { free: 2, paid: 20 },
  /** AI counselor answers per day, free / paid (plan: 5 / day free). */
  counselorPerDay: { free: 5, paid: 50 },
  /** Colleges compared side by side. */
  compareMax: 4,
} as const;

/** Days before a deadline when an email reminder goes out. */
export const REMINDER_DAYS = [14, 7, 1] as const;

/** Facts older than this show in the admin "stale" list. */
export const STALE_AFTER_DAYS = 365;

/** Free part of the question bank (plan: first 50 questions). */
export const FREE_BANK_QUESTIONS = 50;
