import type { DeadlineItem } from "./deadlines";

function esc(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Lines longer than 75 octets are folded (RFC 5545 3.1). */
function fold(line: string): string {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = " " + rest.slice(74);
  }
  out.push(rest);
  return out.join("\r\n");
}

/** An iCalendar file with one all-day event per deadline. */
export function buildIcs(items: DeadlineItem[], opts: { calendarName: string; domain: string; now?: Date }): string {
  const stamp = (opts.now ?? new Date()).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", `PRODID:-//${esc(opts.calendarName)}//Deadlines//EN`, "CALSCALE:GREGORIAN", `X-WR-CALNAME:${esc(opts.calendarName)}`];
  for (const it of items) {
    const start = it.date.replace(/-/g, "");
    const endDate = new Date(Date.parse(it.date + "T00:00:00Z") + 86_400_000).toISOString().slice(0, 10).replace(/-/g, "");
    const summary = it.collegeName ? `${it.collegeName}: ${it.title}` : it.title;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${esc(it.key)}@${opts.domain}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${endDate}`,
      fold(`SUMMARY:${esc(summary)}`),
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "TRIGGER:-P7D",
      fold(`DESCRIPTION:${esc(summary)}`),
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
