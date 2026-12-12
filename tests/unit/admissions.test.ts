import { describe, expect, it } from "vitest";
import { balanceHint, fitBand, shownFit } from "@/lib/admissions/fit";
import { trackerProgress } from "@/lib/admissions/tracker";
import { affordability, formsFor } from "@/lib/admissions/aid";
import { closingInstant, daysBetween, reminderDue, sortDeadlines, urgency, upcomingSatDates } from "@/lib/admissions/deadlines";
import { buildIcs } from "@/lib/admissions/ics";
import { allPairs, applyChoice, initialRatings, orderByRatings } from "@/lib/admissions/rank";
import { matchCollege, pasteLines } from "@/lib/admissions/paste";
import { basicFeedback, wordCount } from "@/lib/admissions/essay";
import { roadmap } from "@/lib/admissions/roadmap";
import { parseFilters, slugify } from "@/lib/admissions/search";
import { mapScorecard, zoneForState } from "@/lib/admissions/scorecard";

describe("fit", () => {
  it("very selective colleges are always a reach", () => {
    expect(fitBand({ score: 1600, sat25: 1450, sat75: 1560, acceptanceRate: 0.05 })).toBe("REACH");
  });
  it("uses the middle-50 range and acceptance rate", () => {
    const c = { sat25: 1200, sat75: 1400 };
    expect(fitBand({ score: 1100, ...c, acceptanceRate: 0.7 })).toBe("REACH");
    expect(fitBand({ score: 1300, ...c, acceptanceRate: 0.7 })).toBe("MATCH");
    expect(fitBand({ score: 1300, ...c, acceptanceRate: 0.2 })).toBe("REACH");
    expect(fitBand({ score: 1450, ...c, acceptanceRate: 0.7 })).toBe("SAFETY");
    expect(fitBand({ score: 1450, ...c, acceptanceRate: 0.4 })).toBe("MATCH");
  });
  it("falls back to acceptance rate, and override wins", () => {
    expect(fitBand({ score: null, sat25: null, sat75: null, acceptanceRate: 0.8 })).toBe("SAFETY");
    expect(fitBand({ score: null, sat25: null, sat75: null, acceptanceRate: null })).toBeNull();
    expect(shownFit("SAFETY", { score: 900, sat25: 1400, sat75: 1500, acceptanceRate: 0.5 })).toBe("SAFETY");
  });
  it("balance hint", () => {
    expect(balanceHint([])).toBe("empty");
    expect(balanceHint(["REACH", "MATCH", "MATCH", "SAFETY"])).toBe("needSafety");
    expect(balanceHint(["REACH", "MATCH", "SAFETY", "SAFETY"])).toBe("needMatch");
    expect(balanceHint(["REACH", "REACH", "REACH", "REACH", "REACH", "MATCH", "MATCH", "SAFETY", "SAFETY", "REACH", "REACH"])).toBe("tooManyReach");
    expect(balanceHint(["REACH", "REACH", "MATCH", "MATCH", "SAFETY", "SAFETY"])).toBe("balanced");
  });
});

describe("tracker and aid", () => {
  it("progress ignores not-needed steps", () => {
    expect(trackerProgress([])).toBe(0);
    const steps = ["FORM", "PERSONAL_ESSAY", "SUPPLEMENTS", "SAT_SENT", "ENGLISH_SENT"].map((kind) => ({ kind, state: "DONE" as const }));
    const rest = ["SCHOOL_REPORT", "RECOMMENDATIONS", "AID_FORMS", "INTERVIEW", "SUBMITTED"].map((kind) => ({ kind, state: "NOT_NEEDED" as const }));
    expect(trackerProgress([...steps, ...rest])).toBe(1);
  });
  it("aid forms and affordability", () => {
    expect(formsFor([{ cssProfile: true, intlAid: "NEED_BLIND" }])).toContain("CSS_PROFILE");
    expect(formsFor([{ cssProfile: false, intlAid: "NONE" }])).not.toContain("CSS_PROFILE");
    expect(affordability(80000, 30000)).toEqual({ kind: "gap", gap: 50000 });
    expect(affordability(20000, 30000).kind).toBe("covered");
    expect(affordability(null, 30000).kind).toBe("unknown");
  });
});

describe("deadlines", () => {
  it("days, urgency and reminders", () => {
    expect(daysBetween("2026-12-01", "2027-01-01")).toBe(31);
    expect(urgency("2026-12-01", "2026-12-05")).toBe("soon");
    expect(urgency("2026-12-01", "2026-11-30")).toBe("past");
    expect(urgency("2026-12-01", "2026-12-30")).toBe("later");
    expect(reminderDue("2026-12-18", "2027-01-01", [14, 7, 1])).toBe(14);
    expect(reminderDue("2026-12-19", "2027-01-01", [14, 7, 1])).toBeNull();
  });
  it("sorts and drops past rows", () => {
    const rows = sortDeadlines(
      [
        { key: "b", kind: "OWN", date: "2027-01-05", title: "b" },
        { key: "a", kind: "OWN", date: "2026-11-01", title: "a" },
        { key: "c", kind: "ROUND", date: "2027-01-01", title: "c" },
      ],
      "2026-12-12",
    );
    expect(rows.map((r) => r.key)).toEqual(["c", "b"]);
  });
  it("SAT dates are upcoming only", () => {
    expect(upcomingSatDates("2027-01-01").every((d) => d.test >= "2027-01-01")).toBe(true);
  });
  it("closing time is 11:59 pm in the college's zone", () => {
    expect(closingInstant("2027-01-01", "America/New_York").toISOString()).toBe("2027-01-02T04:59:00.000Z");
    expect(closingInstant("2027-07-01", "America/Los_Angeles").toISOString()).toBe("2027-07-02T06:59:00.000Z");
  });
  it("builds a calendar file", () => {
    const ics = buildIcs([{ key: "own-1", kind: "OWN", date: "2027-01-01", title: "Send transcript, then call", collegeName: "Sample U" }], {
      calendarName: "Caliber",
      domain: "example.com",
      now: new Date("2026-12-12T00:00:00Z"),
    });
    expect(ics).toContain("DTSTART;VALUE=DATE:20270101");
    expect(ics).toContain("DTEND;VALUE=DATE:20270102");
    expect(ics).toContain("SUMMARY:Sample U: Send transcript\\, then call");
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });
});

describe("rank my list", () => {
  it("orders by choices", () => {
    let r = initialRatings(["a", "b", "c"]);
    expect(allPairs(["a", "b", "c"])).toHaveLength(3);
    r = applyChoice(r, "c", "a");
    r = applyChoice(r, "c", "b");
    r = applyChoice(r, "b", "a");
    expect(orderByRatings(r)).toEqual(["c", "b", "a"]);
  });
});

describe("paste a list", () => {
  const colleges = [
    { id: "1", name: "University of Michigan-Ann Arbor" },
    { id: "2", name: "Massachusetts Institute of Technology" },
    { id: "3", name: "Michigan State University" },
  ];
  it("splits lines and matches names", () => {
    expect(pasteLines("1. MIT\n- Michigan State University\n\n")).toEqual(["MIT", "Michigan State University"]);
    expect(matchCollege("Michigan State University", colleges)?.id).toBe("3");
    expect(matchCollege("massachusetts institute of technology", colleges)?.id).toBe("2");
    expect(matchCollege("University of Michigan", colleges)?.id).toBe("1");
    expect(matchCollege("Nowhere College", colleges)).toBeNull();
  });
});

describe("essays", () => {
  it("counts words and gives basic feedback", () => {
    expect(wordCount("  one two\nthree  ")).toBe(3);
    expect(basicFeedback("I like it.", 2).length).toContain("over the limit");
  });
});

describe("roadmap", () => {
  it("marks the first unfinished step current", () => {
    const r = roadmap({ onboarded: true, satDone: false, listSize: 8, essaysDone: 0, submitted: 0 });
    expect(r.map((s) => s.state)).toEqual(["done", "current", "done", "later", "later"]);
  });
});

describe("search and scorecard", () => {
  it("parses filters, ignoring bad ones", () => {
    expect(parseFilters({ state: "ny", sort: "cost" })).toMatchObject({ state: "NY", sort: "cost", page: 1 });
    expect(parseFilters({ admit: "nonsense" }).admit).toBeUndefined();
    expect(slugify("Texas A & M University-College Station")).toBe("texas-a-and-m-university-college-station");
  });
  it("maps flat and nested Scorecard rows", () => {
    const flat = {
      id: 123,
      "school.name": "Sample University",
      "school.state": "CA",
      "school.ownership": 2,
      "school.school_url": "www.sample.edu",
      "latest.admissions.admission_rate.overall": 0.25,
      "latest.admissions.sat_scores.25th_percentile.critical_reading": 650,
      "latest.admissions.sat_scores.25th_percentile.math": 660,
      "latest.admissions.sat_scores.75th_percentile.critical_reading": 740,
      "latest.admissions.sat_scores.75th_percentile.math": 780,
      "latest.admissions.test_requirements": 5,
    };
    expect(mapScorecard(flat)).toMatchObject({ unitId: 123, control: "PRIVATE_NONPROFIT", website: "https://www.sample.edu", sat25: 1310, sat75: 1520, testPolicy: "OPTIONAL" });
    expect(mapScorecard({ id: 9, school: { name: "Nested College", ownership: 1 } })).toMatchObject({ name: "Nested College", control: "PUBLIC", sat25: null });
    expect(mapScorecard({ id: 9 })).toBeNull();
    expect(zoneForState("CA")).toBe("America/Los_Angeles");
    expect(zoneForState("NY")).toBe("America/New_York");
  });
});
