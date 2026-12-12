/**
 * College Scorecard (U.S. Department of Education) → College fields.
 * API: https://api.data.gov/ed/collegescorecard/v1/schools (docs: https://collegescorecard.ed.gov/data/api-documentation/)
 * With `fields=` the API returns flat dotted keys; without it, nested objects. Both are read.
 */
export const SCORECARD_URL = "https://api.data.gov/ed/collegescorecard/v1/schools";
export const SCORECARD_SOURCE = "https://collegescorecard.ed.gov/";

export const SCORECARD_FIELDS = [
  "id",
  "school.name",
  "school.city",
  "school.state",
  "school.ownership",
  "school.school_url",
  "latest.student.size",
  "latest.admissions.admission_rate.overall",
  "latest.admissions.sat_scores.25th_percentile.critical_reading",
  "latest.admissions.sat_scores.25th_percentile.math",
  "latest.admissions.sat_scores.75th_percentile.critical_reading",
  "latest.admissions.sat_scores.75th_percentile.math",
  "latest.admissions.test_requirements",
  "latest.cost.attendance.academic_year",
  "latest.cost.tuition.out_of_state",
] as const;

type Row = Record<string, unknown>;

export function pick(row: Row, path: string): unknown {
  if (path in row) return row[path];
  let cur: unknown = row;
  for (const part of path.split(".")) {
    if (cur && typeof cur === "object" && part in (cur as Row)) cur = (cur as Row)[part];
    else return undefined;
  }
  return cur;
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);

export interface ScorecardCollege {
  unitId: number;
  name: string;
  city: string | null;
  state: string | null;
  control: "PUBLIC" | "PRIVATE_NONPROFIT" | "PRIVATE_FORPROFIT" | null;
  website: string | null;
  undergradSize: number | null;
  acceptanceRate: number | null;
  sat25: number | null;
  sat75: number | null;
  testPolicy: "REQUIRED" | "OPTIONAL" | "BLIND" | "UNKNOWN";
  costOfAttendance: number | null;
  tuitionOutOfState: number | null;
}

/** test_requirements: 1 required, 2 recommended, 3 neither required nor recommended, 5 considered but not required. */
function policy(v: unknown): ScorecardCollege["testPolicy"] {
  switch (num(v)) {
    case 1:
      return "REQUIRED";
    case 2:
    case 5:
      return "OPTIONAL";
    case 3:
      return "BLIND";
    default:
      return "UNKNOWN";
  }
}

function sumOrNull(a: number | null, b: number | null): number | null {
  return a != null && b != null ? Math.round((a + b) / 10) * 10 : null;
}

export function mapScorecard(row: Row): ScorecardCollege | null {
  const unitId = num(pick(row, "id"));
  const name = str(pick(row, "school.name"));
  if (unitId == null || !name) return null;
  const own = num(pick(row, "school.ownership"));
  let website = str(pick(row, "school.school_url"));
  if (website && !/^https?:\/\//.test(website)) website = `https://${website}`;
  return {
    unitId,
    name,
    city: str(pick(row, "school.city")),
    state: str(pick(row, "school.state")),
    control: own === 1 ? "PUBLIC" : own === 2 ? "PRIVATE_NONPROFIT" : own === 3 ? "PRIVATE_FORPROFIT" : null,
    website,
    undergradSize: num(pick(row, "latest.student.size")),
    acceptanceRate: num(pick(row, "latest.admissions.admission_rate.overall")),
    sat25: sumOrNull(num(pick(row, "latest.admissions.sat_scores.25th_percentile.critical_reading")), num(pick(row, "latest.admissions.sat_scores.25th_percentile.math"))),
    sat75: sumOrNull(num(pick(row, "latest.admissions.sat_scores.75th_percentile.critical_reading")), num(pick(row, "latest.admissions.sat_scores.75th_percentile.math"))),
    testPolicy: policy(pick(row, "latest.admissions.test_requirements")),
    costOfAttendance: num(pick(row, "latest.cost.attendance.academic_year")),
    tuitionOutOfState: num(pick(row, "latest.cost.tuition.out_of_state")),
  };
}

/** U.S. state → IANA zone (rounds close at 11:59 pm college time). */
const ZONES: Record<string, string> = {
  CA: "America/Los_Angeles", OR: "America/Los_Angeles", WA: "America/Los_Angeles", NV: "America/Los_Angeles",
  AZ: "America/Phoenix", CO: "America/Denver", UT: "America/Denver", NM: "America/Denver", WY: "America/Denver", MT: "America/Denver", ID: "America/Boise",
  TX: "America/Chicago", IL: "America/Chicago", MN: "America/Chicago", WI: "America/Chicago", IA: "America/Chicago", MO: "America/Chicago", LA: "America/Chicago",
  AR: "America/Chicago", OK: "America/Chicago", KS: "America/Chicago", NE: "America/Chicago", SD: "America/Chicago", ND: "America/Chicago", AL: "America/Chicago",
  MS: "America/Chicago", TN: "America/Chicago", AK: "America/Anchorage", HI: "Pacific/Honolulu",
};
export function zoneForState(state: string | null | undefined): string {
  return (state && ZONES[state]) || "America/New_York";
}
