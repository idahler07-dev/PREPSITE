/**
 * Fictional sample colleges for development and end-to-end tests.
 * Names say "Sample" so nobody mistakes them for real schools; all rows have sample = true
 * and are removed by `pnpm samples:remove`. Real colleges come from the College Scorecard import.
 */
type Round = { kind: "EARLY_DECISION" | "EARLY_ACTION" | "REGULAR"; month: number; day: number };

export interface SampleCollege {
  slug: string;
  name: string;
  city: string;
  state: string;
  control: "PUBLIC" | "PRIVATE_NONPROFIT";
  undergradSize: number;
  acceptanceRate: number;
  sat25: number;
  sat75: number;
  testPolicy: "REQUIRED" | "OPTIONAL";
  intlAid: "NEED_BLIND" | "NEED_AWARE" | "LIMITED" | "NONE";
  costOfAttendance: number;
  majors: string[];
  timeZone: string;
  cssProfile: boolean;
  rounds: Round[];
  prompt: string;
}

export const SAMPLE_COLLEGES: SampleCollege[] = [
  {
    slug: "sample-northfield-university",
    name: "Sample Northfield University",
    city: "Northfield",
    state: "MA",
    control: "PRIVATE_NONPROFIT",
    undergradSize: 6500,
    acceptanceRate: 0.06,
    sat25: 1500,
    sat75: 1570,
    testPolicy: "REQUIRED",
    intlAid: "NEED_BLIND",
    costOfAttendance: 86000,
    majors: ["Computer Science", "Economics", "Biology"],
    timeZone: "America/New_York",
    cssProfile: true,
    rounds: [
      { kind: "EARLY_ACTION", month: 11, day: 1 },
      { kind: "REGULAR", month: 1, day: 1 },
    ],
    prompt: "Tell us about a question you could not stop thinking about.",
  },
  {
    slug: "sample-lakeshore-college",
    name: "Sample Lakeshore College",
    city: "Lakeshore",
    state: "MI",
    control: "PRIVATE_NONPROFIT",
    undergradSize: 2100,
    acceptanceRate: 0.32,
    sat25: 1320,
    sat75: 1460,
    testPolicy: "OPTIONAL",
    intlAid: "NEED_AWARE",
    costOfAttendance: 72000,
    majors: ["Psychology", "Mathematics", "History"],
    timeZone: "America/Detroit",
    cssProfile: true,
    rounds: [
      { kind: "EARLY_DECISION", month: 11, day: 15 },
      { kind: "REGULAR", month: 1, day: 15 },
    ],
    prompt: "Why Lakeshore? Name one class or place you would seek out.",
  },
  {
    slug: "sample-state-university",
    name: "Sample State University",
    city: "Capital City",
    state: "TX",
    control: "PUBLIC",
    undergradSize: 38000,
    acceptanceRate: 0.65,
    sat25: 1150,
    sat75: 1350,
    testPolicy: "OPTIONAL",
    intlAid: "LIMITED",
    costOfAttendance: 58000,
    majors: ["Engineering", "Business", "Nursing"],
    timeZone: "America/Chicago",
    cssProfile: false,
    rounds: [
      { kind: "EARLY_ACTION", month: 11, day: 1 },
      { kind: "REGULAR", month: 2, day: 1 },
    ],
    prompt: "Describe a community you belong to and your place in it.",
  },
];
