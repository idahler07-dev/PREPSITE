import "server-only";
import { db } from "@/lib/db";
import { env } from "@/lib/env";

/** Product events from the plan (names are fixed so funnels keep working). */
export type ProductEvent =
  | "signed up"
  | "finished onboarding"
  | "finished diagnostic"
  | "started plan"
  | "practice set done"
  | "test done"
  | "college added"
  | "deadline added"
  | "essay feedback asked"
  | "counselor asked"
  | "upgraded";

/**
 * Record a product event. Stored in the database and, when POSTHOG_KEY is set,
 * sent to PostHog's capture API (no browser SDK, no cookies). Never throws.
 */
export async function track(userId: string | null, name: ProductEvent, props: Record<string, unknown> = {}) {
  try {
    await db.analyticsEvent.create({ data: { userId, name, props: props as object } });
    const e = env();
    if (e.POSTHOG_KEY && e.NODE_ENV === "production") {
      await fetch(`${e.POSTHOG_HOST.replace(/\/$/, "")}/i/v0/e/`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ api_key: e.POSTHOG_KEY, event: name, distinct_id: userId ?? "anonymous", properties: { ...props, $process_person_profile: !!userId } }),
        signal: AbortSignal.timeout(3000),
      }).catch(() => {});
    }
  } catch (err) {
    console.error("[analytics]", err);
  }
}
