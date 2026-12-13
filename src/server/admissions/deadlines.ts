import "server-only";
import { db } from "@/lib/db";
import { REMINDER_DAYS } from "@/config/admissions";
import { SAT_DATES } from "@/config/sat-dates";
import { isoDay, reminderDue, sortDeadlines, type DeadlineItem } from "@/lib/admissions/deadlines";
import { HttpError } from "@/server/http";
import { track } from "@/server/analytics/events";

export type DeadlineLabels = {
  satTest: string;
  satRegister: string;
  round: (kind: string) => string;
  aid: string;
};

/**
 * Every deadline that matters to the student: their own items, the rounds of
 * colleges on their list (the round they picked, or every round when none is
 * picked), aid deadlines, and one SAT date (their test date, or the next one).
 */
export async function deadlineItems(userId: string, labels: DeadlineLabels, opts: { includePast?: boolean; today?: string } = {}): Promise<DeadlineItem[]> {
  const today = opts.today ?? isoDay(new Date());
  const [user, own, entries] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { testDate: true } }),
    db.deadline.findMany({ where: { userId }, include: { college: { select: { name: true, slug: true, timeZone: true } } } }),
    db.collegeListEntry.findMany({
      where: { userId, status: { in: ["CONSIDERING", "APPLYING"] } },
      select: { round: true, college: { select: { name: true, slug: true, timeZone: true, rounds: true } } },
    }),
  ]);
  const items: DeadlineItem[] = own.map((d) => ({
    key: `own-${d.id}`,
    kind: "OWN",
    date: isoDay(d.dueOn),
    title: d.title,
    collegeName: d.college?.name,
    collegeSlug: d.college?.slug,
    timeZone: d.college?.timeZone,
    ownId: d.id,
    done: !!d.doneAt,
  }));
  for (const e of entries) {
    const rounds = e.college.rounds.filter((r) => !e.round || r.kind === e.round);
    for (const r of rounds) {
      if (r.deadline)
        items.push({ key: `round-${r.id}`, kind: "ROUND", date: isoDay(r.deadline), title: labels.round(r.kind), collegeName: e.college.name, collegeSlug: e.college.slug, timeZone: e.college.timeZone });
      if (r.aidDeadline)
        items.push({ key: `aid-${r.id}`, kind: "AID", date: isoDay(r.aidDeadline), title: `${labels.aid} (${labels.round(r.kind)})`, collegeName: e.college.name, collegeSlug: e.college.slug, timeZone: e.college.timeZone });
    }
  }
  // One SAT date, not the whole calendar: the student's own test date, or the next one.
  const picked = user?.testDate ? isoDay(user.testDate) : null;
  const sat = SAT_DATES.find((s) => s.test === picked && s.test >= today) ?? SAT_DATES.find((s) => s.test >= today);
  if (sat) {
    items.push({ key: `sat-${sat.test}`, kind: "SAT_TEST", date: sat.test, title: labels.satTest });
    items.push({ key: `satreg-${sat.test}`, kind: "SAT_REGISTER", date: sat.register, title: labels.satRegister });
  }
  return sortDeadlines(items, today, opts.includePast);
}

export async function addDeadline(userId: string, input: { title: string; dueOn: string; collegeId?: string | null; note?: string | null }) {
  if (input.collegeId) {
    const ok = await db.college.findUnique({ where: { id: input.collegeId }, select: { id: true } });
    if (!ok) throw new HttpError(404, "NOT_FOUND");
  }
  const d = await db.deadline.create({
    data: { userId, title: input.title, dueOn: new Date(input.dueOn + "T00:00:00Z"), collegeId: input.collegeId ?? null, note: input.note ?? null },
  });
  await track(userId, "deadline added", {});
  return d;
}

export async function setDeadlineDone(userId: string, id: string, done: boolean) {
  const r = await db.deadline.updateMany({ where: { id, userId }, data: { doneAt: done ? new Date() : null } });
  if (r.count === 0) throw new HttpError(404, "NOT_FOUND");
}

export async function deleteDeadline(userId: string, id: string) {
  await db.deadline.deleteMany({ where: { id, userId } });
}

/** Users who could have a deadline reminder today. */
async function candidates() {
  return db.user.findMany({
    where: { OR: [{ deadlines: { some: { doneAt: null } } }, { collegeList: { some: {} } }], deletionScheduledAt: null },
    select: { id: true, email: true, telegramId: true, locale: true, notificationPrefs: true },
    take: 20000,
  });
}

/** Daily: email (and Telegram) reminders 14, 7 and 1 days before each deadline. Each is sent once. */
export async function sendDeadlineReminders(now = new Date()) {
  const { notify } = await import("@/server/notify");
  const today = isoDay(now);
  let sent = 0;
  for (const user of await candidates()) {
    const items = await deadlineItems(user.id, { satTest: "SAT", satRegister: "SAT registration", round: (k) => k, aid: "Aid" }, { today });
    for (const it of items) {
      if (it.kind === "SAT_TEST" || it.kind === "SAT_REGISTER" || it.done) continue;
      const lead = reminderDue(today, it.date, REMINDER_DAYS);
      if (lead === null) continue;
      const ok = await notify(user, "deadlines", `${it.key}:${lead}`, (t) => ({
        subject: t("deadlines.subject", { title: it.collegeName ? `${it.collegeName}: ${it.title}` : it.title, days: lead }),
        body: t("deadlines.body", { title: it.collegeName ? `${it.collegeName}: ${it.title}` : it.title, days: lead, date: it.date }),
        path: "/deadlines",
        cta: t("deadlines.cta"),
      }));
      if (ok) sent++;
    }
  }
  return sent;
}
