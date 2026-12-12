import "server-only";
import { db } from "@/lib/db";
import { audit } from "@/server/audit";
import { sendDeadlineReminders } from "./deadlines";
import { sendParentReports } from "./parent";

export const DELETE_AFTER_DAYS = 7;

/** Accounts scheduled for deletion more than 7 days ago are removed for good. */
export async function purgeDeletedAccounts(now = new Date()) {
  const cutoff = new Date(now.getTime() - DELETE_AFTER_DAYS * 86_400_000);
  const due = await db.user.findMany({ where: { deletionScheduledAt: { lt: cutoff } }, select: { id: true } });
  for (const u of due) {
    await audit(null, "user.delete", "User", u.id, { scheduled: true });
    await db.user.delete({ where: { id: u.id } });
  }
  return due.length;
}

/** Runs once a day with the billing job. Parent reports go out on Sundays. */
export async function runAdmissionsDaily(now = new Date()) {
  const reminders = await sendDeadlineReminders(now);
  const purged = await purgeDeletedAccounts(now);
  const parents = now.getUTCDay() === 0 ? await sendParentReports(now) : 0;
  await audit(null, "jobs.admissions-daily", "Job", now.toISOString().slice(0, 10), { reminders, purged, parents });
  return { reminders, purged, parents };
}
