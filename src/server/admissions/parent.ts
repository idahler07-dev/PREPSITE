import "server-only";
import siteConfig from "@site";
import { db } from "@/lib/db";
import { isoDay } from "@/lib/admissions/deadlines";
import { notify } from "@/server/notify";

const WEEK = 7 * 86_400_000;

/** One plain-text summary of the student's week. Essay text is never included; titles only if the student allows it. */
export async function parentSummary(userId: string, now = new Date()) {
  const since = new Date(now.getTime() - WEEK);
  const today = isoDay(now);
  const in30 = isoDay(new Date(now.getTime() + 30 * 86_400_000));
  const [user, answered, tests, list, deadlines, essays] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { name: true, parentSeesEssays: true, targetScore: true } }),
    db.response.count({ where: { answeredAt: { gte: since }, module: { attempt: { userId } } } }),
    db.attempt.count({ where: { userId, kind: { in: ["MOCK", "SECTION", "MODULE"] }, completedAt: { gte: since } } }),
    db.collegeListEntry.count({ where: { userId } }),
    db.deadline.findMany({ where: { userId, doneAt: null, dueOn: { gte: new Date(today), lte: new Date(in30) } }, orderBy: { dueOn: "asc" }, take: 5, select: { title: true, dueOn: true } }),
    db.essay.findMany({ where: { userId, updatedAt: { gte: since } }, select: { title: true } }),
  ]);
  const lines = [
    `SAT practice this week: ${answered} questions answered, ${tests} practice test${tests === 1 ? "" : "s"} finished.`,
    `Colleges on the list: ${list}.`,
    deadlines.length ? `Coming up: ${deadlines.map((d) => `${d.title} (${isoDay(d.dueOn)})`).join("; ")}.` : "No deadlines on their own list in the next 30 days.",
    essays.length
      ? user?.parentSeesEssays
        ? `Essays worked on: ${essays.map((e) => e.title).join(", ")}.`
        : `Worked on ${essays.length} essay${essays.length === 1 ? "" : "s"}.`
      : "No essay work this week.",
  ];
  return { name: user?.name ?? "Your student", text: lines.join("\n") };
}

/** Weekly (Sunday): send each parent who was added their student's summary. Once per week per student. */
export async function sendParentReports(now = new Date()) {
  const students = await db.user.findMany({ where: { parentEmail: { not: null }, deletionScheduledAt: null }, select: { id: true, parentEmail: true, notificationPrefs: true } });
  const week = isoDay(new Date(now.getTime() - ((now.getUTCDay() + 6) % 7) * 86_400_000));
  let sent = 0;
  for (const s of students) {
    const { name, text } = await parentSummary(s.id, now);
    // The parent is the recipient; the student's own preference switches it off.
    const ok = await notify({ id: s.id, email: s.parentEmail, telegramId: null, locale: "en", notificationPrefs: s.notificationPrefs }, "parentReport", week, (t) => ({
      subject: t("parentReport.subject", { name, site: siteConfig.name }),
      body: t("parentReport.body", { summary: text }),
      path: "/",
      cta: t("parentReport.cta", { site: siteConfig.name }),
    }));
    if (ok) sent++;
  }
  return sent;
}
