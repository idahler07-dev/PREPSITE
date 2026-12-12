/** Aid profile bands (yearly family income and savings in USD). */
export const INCOME_BANDS = ["UNDER_10K", "10K_30K", "30K_60K", "60K_100K", "100K_200K", "OVER_200K"] as const;
export const SAVINGS_BANDS = ["UNDER_5K", "5K_25K", "25K_100K", "OVER_100K"] as const;
export const PAYERS = ["FAMILY", "SPONSOR", "SELF", "MIXED"] as const;
export const INTL_AID = ["NEED_BLIND", "NEED_AWARE", "LIMITED", "NONE", "UNKNOWN"] as const;

/** Aid forms an international applicant may need; which ones apply depends on the list. */
export const AID_FORMS = ["CSS_PROFILE", "ISFAA", "CERT_OF_FINANCES", "BANK_STATEMENT", "TAX_DOCS"] as const;
export type AidForm = (typeof AID_FORMS)[number];

/** Forms that apply to this list: CSS Profile only when a listed college asks for it. */
export function formsFor(colleges: { cssProfile: boolean; intlAid: string }[]): AidForm[] {
  const forms: AidForm[] = [];
  if (colleges.some((c) => c.cssProfile)) forms.push("CSS_PROFILE");
  if (colleges.some((c) => c.intlAid !== "NONE")) forms.push("ISFAA");
  forms.push("CERT_OF_FINANCES", "BANK_STATEMENT", "TAX_DOCS");
  return forms;
}

export type Affordability = "covered" | "gap" | "unknown";

/** Whether the family's yearly budget covers the sticker cost (before aid). */
export function affordability(costPerYear: number | null | undefined, canPayUsd: number | null | undefined): { kind: Affordability; gap: number } {
  if (costPerYear == null || canPayUsd == null) return { kind: "unknown", gap: 0 };
  const gap = costPerYear - canPayUsd;
  return gap <= 0 ? { kind: "covered", gap: 0 } : { kind: "gap", gap };
}
