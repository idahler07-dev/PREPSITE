import { SAT_DATES } from "@/config/sat-dates";

/** One row on the deadlines page and calendar. Dates are YYYY-MM-DD. */
export interface DeadlineItem {
  key: string;
  kind: "SAT_TEST" | "SAT_REGISTER" | "ROUND" | "AID" | "OWN";
  date: string;
  /** Text shown (already translated by the caller for computed rows, or the student's own title) */
  title: string;
  collegeName?: string;
  collegeSlug?: string;
  /** IANA zone of the college (rounds close at 11:59 pm college time) */
  timeZone?: string;
  ownId?: string;
  done?: boolean;
}

export function isoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Whole days from `today` to `date` (both YYYY-MM-DD). */
export function daysBetween(today: string, date: string): number {
  return Math.round((Date.parse(date + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / 86_400_000);
}

/** Red when under a week away (plan: "red under 7 days"). */
export function urgency(today: string, date: string): "past" | "soon" | "later" {
  const d = daysBetween(today, date);
  return d < 0 ? "past" : d < 7 ? "soon" : "later";
}

export function upcomingSatDates(today: string) {
  return SAT_DATES.filter((d) => d.test >= today);
}

/** Sort by date, then kind; drop past ones unless asked. */
export function sortDeadlines(items: DeadlineItem[], today: string, includePast = false): DeadlineItem[] {
  return items.filter((i) => includePast || i.date >= today).sort((a, b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind));
}

/**
 * When a reminder for a deadline is due: returns the lead time (14/7/1) that
 * matches today, or null. Reminders are sent once per item and lead time.
 */
export function reminderDue(today: string, date: string, leads: readonly number[]): number | null {
  const d = daysBetween(today, date);
  return leads.includes(d) ? d : null;
}

/** "11:59 pm on 1 Jan in the college's zone" shown in the student's own zone, as an ISO instant. */
export function closingInstant(date: string, collegeZone: string): Date {
  // Find the UTC instant whose wall time in collegeZone is date 23:59.
  const guess = new Date(`${date}T23:59:00Z`);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: collegeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(guess);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const wall = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return new Date(guess.getTime() - (wall - guess.getTime()));
}
