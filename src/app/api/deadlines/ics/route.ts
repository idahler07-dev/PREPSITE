import siteConfig from "@site";
import { requireApiUser } from "@/server/auth/session";
import { errorResponse } from "@/server/http";
import { deadlineItems } from "@/server/admissions/deadlines";
import { deadlineLabels } from "@/server/admissions/labels";
import { buildIcs } from "@/lib/admissions/ics";
import { env } from "@/lib/env";

/** Every upcoming deadline as an .ics file to import into Google, Apple or Outlook calendar. */
export async function GET() {
  try {
    const user = await requireApiUser();
    const items = (await deadlineItems(user.id, await deadlineLabels())).filter((i) => !i.done);
    const domain = new URL(env().NEXT_PUBLIC_SITE_URL).hostname;
    const body = buildIcs(items, { calendarName: `${siteConfig.name} deadlines`, domain });
    return new Response(body, {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="deadlines.ics"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
