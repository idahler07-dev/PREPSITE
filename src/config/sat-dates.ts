/**
 * SAT weekend test dates (U.S. and international).
 * Source: https://satsuite.collegeboard.org/sat/dates-deadlines (read 11 Dec 2026).
 * Check again when College Board adds the next school year.
 */
export const SAT_DATES_SOURCE = "https://satsuite.collegeboard.org/sat/dates-deadlines";

export type SatDate = { test: string; register: string; late: string };

export const SAT_DATES: SatDate[] = [
  { test: "2026-10-03", register: "2026-09-18", late: "2026-09-22" },
  { test: "2026-11-07", register: "2026-10-23", late: "2026-10-27" },
  { test: "2026-12-05", register: "2026-11-20", late: "2026-11-24" },
  { test: "2027-03-06", register: "2027-02-19", late: "2027-02-23" },
  { test: "2027-05-01", register: "2027-04-16", late: "2027-04-20" },
  { test: "2027-06-05", register: "2027-05-21", late: "2027-05-25" },
];
