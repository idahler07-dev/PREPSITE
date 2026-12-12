import "server-only";
import { db } from "@/lib/db";
import { AID_FORMS, formsFor, type AidForm } from "@/lib/admissions/aid";
import { HttpError } from "@/server/http";

export async function getAid(userId: string) {
  const [profile, forms, entries] = await Promise.all([
    db.aidProfile.findUnique({ where: { userId } }),
    db.aidFormItem.findMany({ where: { userId } }),
    db.collegeListEntry.findMany({
      where: { userId },
      orderBy: { position: "asc" },
      select: { id: true, status: true, aidOffered: true, netCost: true, college: { select: { id: true, name: true, slug: true, intlAid: true, cssProfile: true, costOfAttendance: true, aidNote: true } } },
    }),
  ]);
  const needed = formsFor(entries.map((e) => e.college));
  return { profile, forms: needed.map((kind) => forms.find((f) => f.kind === kind) ?? { kind, state: "NOT_STARTED" as const, dueOn: null }), entries };
}

export async function saveAidProfile(
  userId: string,
  input: { incomeBand: string | null; savingsBand: string | null; currency: string; payer: string | null; canPayUsd: number | null; needsAid: boolean },
) {
  return db.aidProfile.upsert({ where: { userId }, create: { userId, ...input }, update: input });
}

export async function setAidForm(userId: string, kind: string, state: "NOT_STARTED" | "IN_PROGRESS" | "DONE" | "NOT_NEEDED", dueOn: string | null) {
  if (!AID_FORMS.includes(kind as AidForm)) throw new HttpError(400, "BAD_FORM");
  const data = { state, dueOn: dueOn ? new Date(dueOn + "T00:00:00Z") : null };
  return db.aidFormItem.upsert({ where: { userId_kind: { userId, kind } }, create: { userId, kind, ...data }, update: data });
}
