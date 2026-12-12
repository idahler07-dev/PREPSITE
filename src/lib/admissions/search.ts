import { z } from "zod";

/** College search filters (all optional), parsed from the URL. */
export const collegeFiltersSchema = z.object({
  q: z.string().trim().max(80).optional(),
  state: z.string().trim().max(2).toUpperCase().optional(),
  region: z.enum(["NORTHEAST", "MIDWEST", "SOUTH", "WEST"]).optional(),
  size: z.enum(["SMALL", "MEDIUM", "LARGE"]).optional(),
  control: z.enum(["PUBLIC", "PRIVATE"]).optional(),
  admit: z.enum(["UNDER15", "15TO30", "30TO60", "OVER60"]).optional(),
  satMin: z.coerce.number().int().min(400).max(1600).optional(),
  satMax: z.coerce.number().int().min(400).max(1600).optional(),
  policy: z.enum(["REQUIRED", "OPTIONAL", "BLIND"]).optional(),
  aid: z.enum(["NEED_BLIND", "NEED_AWARE", "LIMITED", "ANY"]).optional(),
  cost: z.enum(["UNDER30", "30TO60", "OVER60"]).optional(),
  major: z.string().trim().max(60).optional(),
  sort: z.enum(["fit", "acceptance", "cost", "name"]).default("name"),
  page: z.coerce.number().int().min(1).max(200).default(1),
});
export type CollegeFilters = z.infer<typeof collegeFiltersSchema>;

export function parseFilters(params: Record<string, string | string[] | undefined>): CollegeFilters {
  const flat: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) {
    const s = Array.isArray(v) ? v[0] : v;
    if (s) flat[k] = s;
  }
  const parsed = collegeFiltersSchema.safeParse(flat);
  return parsed.success ? parsed.data : collegeFiltersSchema.parse({});
}

/** U.S. Census regions. */
export const REGIONS: Record<"NORTHEAST" | "MIDWEST" | "SOUTH" | "WEST", string[]> = {
  NORTHEAST: ["CT", "ME", "MA", "NH", "RI", "VT", "NJ", "NY", "PA"],
  MIDWEST: ["IL", "IN", "MI", "OH", "WI", "IA", "KS", "MN", "MO", "NE", "ND", "SD"],
  SOUTH: ["DE", "DC", "FL", "GA", "MD", "NC", "SC", "VA", "WV", "AL", "KY", "MS", "TN", "AR", "LA", "OK", "TX"],
  WEST: ["AZ", "CO", "ID", "MT", "NV", "NM", "UT", "WY", "AK", "CA", "HI", "OR", "WA"],
};

export const SIZE_BANDS = { SMALL: [0, 4999], MEDIUM: [5000, 14999], LARGE: [15000, 10_000_000] } as const;
export const ADMIT_BANDS = { UNDER15: [0, 0.15], "15TO30": [0.15, 0.3], "30TO60": [0.3, 0.6], OVER60: [0.6, 1.01] } as const;
export const COST_BANDS = { UNDER30: [0, 29_999], "30TO60": [30_000, 59_999], OVER60: [60_000, 10_000_000] } as const;

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}
