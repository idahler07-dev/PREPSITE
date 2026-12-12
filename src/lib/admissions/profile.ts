import { z } from "zod";

export const GRADES = ["9", "10", "11", "12", "GAP"] as const;
export const STUDY_TIMES = ["MORNING", "AFTERNOON", "EVENING", "LATE"] as const;
export const STUDY_MINUTES = [15, 30, 60, 90] as const;

/** The admissions half of onboarding and settings. Every field is optional; empty strings clear a field. */
export function admissionsProfileSchema(now = new Date()) {
  const year = now.getUTCFullYear();
  return z.object({
    grade: z.enum(GRADES).nullable().optional(),
    country: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^([A-Z]{2})?$/)
      .transform((s) => (s === "" ? null : s))
      .nullable()
      .optional(),
    startYear: z.number().int().min(year).max(year + 6).nullable().optional(),
    studyMinutes: z
      .number()
      .int()
      .refine((n) => (STUDY_MINUTES as readonly number[]).includes(n))
      .nullable()
      .optional(),
    studyTime: z.enum(STUDY_TIMES).nullable().optional(),
    applyingUS: z.boolean().nullable().optional(),
    parentEmail: z
      .string()
      .trim()
      .toLowerCase()
      .max(200)
      .refine((s) => s === "" || z.string().email().safeParse(s).success, { message: "email" })
      .transform((s) => (s === "" ? null : s))
      .nullable()
      .optional(),
    parentSeesEssays: z.boolean().optional(),
  });
}

export type AdmissionsProfile = z.infer<ReturnType<typeof admissionsProfileSchema>>;

/** Read the profile fields from a submitted form (names used by AdmissionsFields). */
export function readAdmissionsForm(f: FormData) {
  const numOrNull = (k: string) => (f.get(k) ? Number(f.get(k)) : null);
  const strOrNull = (k: string) => (f.get(k) ? String(f.get(k)) : null);
  const applying = f.get("applyingUS");
  return {
    grade: strOrNull("grade"),
    country: String(f.get("country") ?? ""),
    startYear: numOrNull("startYear"),
    studyMinutes: numOrNull("studyMinutes"),
    studyTime: strOrNull("studyTime"),
    applyingUS: applying === "yes" ? true : applying === "no" ? false : null,
  };
}

/** The saved profile in the shape the forms take. */
export function profileValue(u: {
  grade: string | null;
  country: string | null;
  startYear: number | null;
  studyMinutes: number | null;
  studyTime: string | null;
  applyingUS: boolean | null;
  parentEmail: string | null;
  parentSeesEssays: boolean;
}) {
  return {
    grade: u.grade,
    country: u.country,
    startYear: u.startYear,
    studyMinutes: u.studyMinutes,
    studyTime: u.studyTime,
    applyingUS: u.applyingUS,
    parentEmail: u.parentEmail,
    parentSeesEssays: u.parentSeesEssays,
  };
}
