import "server-only";
import siteConfig from "@site";
import { db } from "@/lib/db";
import { ADMISSIONS_LIMITS } from "@/config/admissions";
import { startOfDayInZone } from "@/lib/stats/streak";
import { counselorReplyJsonSchema, counselorReplySchema, trimHistory, type CounselorMessage } from "@/lib/admissions/counselor";
import { matchCollege } from "@/lib/admissions/paste";
import { isoDay } from "@/lib/admissions/deadlines";
import { aiAvailable, models } from "@/server/ai/client";
import { generateJson } from "@/server/ai/structured";
import { getEntitlement } from "@/server/billing/entitlement";
import { HttpError } from "@/server/http";
import { track } from "@/server/analytics/events";
import { getList } from "./colleges";
import { deadlineItems, type DeadlineLabels } from "./deadlines";
import { scoreForFit } from "./score";

const FEATURE = "counselor";

export async function counselorLeft(userId: string): Promise<{ used: number; limit: number }> {
  const ent = await getEntitlement(userId);
  const limit = ent.premium ? ADMISSIONS_LIMITS.counselorPerDay.paid : ADMISSIONS_LIMITS.counselorPerDay.free;
  const used = await db.aiUsage.count({ where: { userId, feature: FEATURE, createdAt: { gte: startOfDayInZone(new Date(), siteConfig.defaultTimeZone) } } });
  return { used, limit };
}

const SYSTEM = `You are a college admissions counselor inside a study app for international students applying to US colleges (and preparing for the SAT).
Rules:
- Be practical, kind and brief. Plain English for a reader whose first language may not be English. Short paragraphs; lists when they help.
- Never promise admission or a scholarship. Say what is likely and why.
- Never write, rewrite or outline a student's essay text. You may suggest topics to think about and ask questions.
- Facts about colleges (deadlines, aid, test policy) change every year: tell the student to confirm on the college's own site. Use the catalogue data given to you when it is relevant, and say when something isn't in it.
- Don't ask for or repeat sensitive details (passport numbers, bank details).
- When it would help the student act, add up to 3 suggestions: ADD_COLLEGE with the college's full name, or ADD_DEADLINE with a short title and a YYYY-MM-DD date. Only suggest a deadline when the date is in the context or the student gave it. Suggestions are optional; the app asks the student before doing anything.`;

/** One counselor turn. Context: profile, score, list with fit, next deadlines, essays. */
export async function askCounselor(userId: string, messages: CounselorMessage[], labels: DeadlineLabels) {
  if (!aiAvailable()) throw new HttpError(503, "AI_OFF");
  const { used, limit } = await counselorLeft(userId);
  if (used >= limit) throw new HttpError(429, "AI_LIMIT", String(limit));
  const history = trimHistory(messages);
  if (history.length === 0 || history[history.length - 1]!.role !== "user") throw new HttpError(400, "VALIDATION");

  const [user, score, list, deadlines, essays] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: userId }, select: { name: true, grade: true, country: true, startYear: true, testDate: true, targetScore: true, applyingUS: true } }),
    scoreForFit(userId),
    getList(userId, await scoreForFit(userId)),
    deadlineItems(userId, labels),
    db.essay.findMany({ where: { userId }, select: { title: true, kind: true, doneAt: true }, take: 20 }),
  ]);
  const context = [
    `Today: ${isoDay(new Date())}`,
    `Student: grade ${user.grade ?? "?"}, country ${user.country ?? "?"}, wants to start college in ${user.startYear ?? "?"}, applying to the US: ${user.applyingUS ?? "?"}`,
    `SAT: current score or estimate ${score ?? "none yet"}, target ${user.targetScore ?? "?"}, test date ${user.testDate ? isoDay(user.testDate) : "?"}`,
    `College list (${list.length}): ${list.map((e) => `${e.college.name} [${e.fit ?? "fit unknown"}, ${e.status}${e.round ? `, ${e.round}` : ""}, admit ${e.college.acceptanceRate != null ? Math.round(e.college.acceptanceRate * 100) + "%" : "?"}, SAT ${e.college.sat25 ?? "?"}-${e.college.sat75 ?? "?"}, intl aid ${e.college.intlAid}]`).join("; ") || "empty"}`,
    `Next deadlines: ${deadlines.slice(0, 8).map((d) => `${d.date} ${d.collegeName ? d.collegeName + ": " : ""}${d.title}`).join("; ") || "none"}`,
    `Essays: ${essays.map((e) => `${e.title} (${e.kind}${e.doneAt ? ", done" : ""})`).join("; ") || "none"}`,
  ].join("\n");
  const transcript = history.map((m) => `${m.role === "user" ? "Student" : "Counselor"}: ${m.content}`).join("\n\n");

  const out = await generateJson({
    model: models().fast,
    system: SYSTEM,
    user: `Context about this student (from the app):\n${context}\n\nConversation so far:\n${transcript}\n\nWrite the counselor's next reply.`,
    jsonSchema: counselorReplyJsonSchema,
    schema: counselorReplySchema,
    maxTokens: 2000,
    feature: FEATURE,
    userId,
  });
  await track(userId, "counselor asked", {});

  // Only offer actions the app can actually do: colleges must be in the catalogue, dates must be real.
  const catalogue = await db.college.findMany({ where: { published: true }, select: { id: true, name: true, slug: true } });
  const listed = new Set(list.map((e) => e.collegeId));
  const suggestions: ({ type: "ADD_COLLEGE"; collegeId: string; name: string; slug: string } | { type: "ADD_DEADLINE"; title: string; dueOn: string })[] = [];
  for (const s of out.suggestions.slice(0, 3)) {
    if (s.type === "ADD_COLLEGE" && s.collegeName) {
      const m = matchCollege(s.collegeName, catalogue);
      const c = m ? catalogue.find((x) => x.id === m.id) : null;
      if (c && !listed.has(c.id)) suggestions.push({ type: "ADD_COLLEGE", collegeId: c.id, name: c.name, slug: c.slug });
    } else if (s.type === "ADD_DEADLINE" && s.title && s.dueOn && /^\d{4}-\d{2}-\d{2}$/.test(s.dueOn) && !Number.isNaN(Date.parse(s.dueOn))) {
      suggestions.push({ type: "ADD_DEADLINE", title: s.title.slice(0, 120), dueOn: s.dueOn });
    }
  }
  return { reply: out.reply, suggestions };
}
