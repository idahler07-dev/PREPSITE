import { getFormatter, getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/server/auth/session";
import { deadlineItems } from "@/server/admissions/deadlines";
import { deadlineLabels } from "@/server/admissions/labels";
import { closingInstant, daysBetween, isoDay, urgency } from "@/lib/admissions/deadlines";
import { REMINDER_DAYS } from "@/config/admissions";
import { Link } from "@/i18n/navigation";
import { Container, PageHeader, Panel } from "@/components/layout/page-header";
import { AddDialog } from "@/components/layout/add-dialog";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/layout/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AddDeadline, OwnDeadlineControls } from "@/components/admissions/deadline-controls";

export async function generateMetadata() {
  const t = await getTranslations("adm.deadlines");
  return { title: t("title") };
}

/** Every deadline in one list, grouped by month: own items, college rounds, aid forms, SAT dates. */
export default async function DeadlinesPage({ searchParams }: { searchParams: Promise<{ past?: string }> }) {
  const user = await requireUser("/deadlines");
  const showPast = (await searchParams).past === "1";
  const t = await getTranslations("adm.deadlines");
  const format = await getFormatter();
  const today = isoDay(new Date());
  const [items, list] = await Promise.all([
    deadlineItems(user.id, await deadlineLabels(), { includePast: showPast, today }),
    db.collegeListEntry.findMany({ where: { userId: user.id }, orderBy: { position: "asc" }, select: { college: { select: { id: true, name: true } } } }),
  ]);
  const months = new Map<string, typeof items>();
  for (const it of items) {
    const k = it.date.slice(0, 7);
    months.set(k, [...(months.get(k) ?? []), it]);
  }
  const day = (d: string) => format.dateTime(new Date(d + "T12:00:00Z"), { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

  return (
    <Container>
      <PageHeader
        title={t("title")}
        description={t("description", { days: REMINDER_DAYS.join(", ") })}
        actions={
          <>
            <Button asChild variant="ghost">
              <Link href={showPast ? "/deadlines" : "/deadlines?past=1"}>{showPast ? t("hidePast") : t("showPast")}</Link>
            </Button>
            <Button asChild variant="outline">
              <a href="/api/deadlines/ics" download>
                {t("ics")}
              </a>
            </Button>
            <AddDialog label={t("add.short")} title={t("add.submit")}>
              <AddDeadline colleges={list.map((e) => e.college)} />
            </AddDialog>
          </>
        }
      />
      {items.length === 0 ? (
        <EmptyState body={t("empty")} />
      ) : (
        <Panel list>
          {[...months.entries()].map(([month, rows]) => (
            <section key={month} aria-labelledby={`m-${month}`}>
              <h2 id={`m-${month}`} className="bg-surface-2/60 px-4 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {format.dateTime(new Date(month + "-15T12:00:00Z"), { month: "long", year: "numeric", timeZone: "UTC" })}
              </h2>
              <ul className="divide-y border-t">
                {rows.map((it) => {
                  const u = urgency(today, it.date);
                  const days = daysBetween(today, it.date);
                  const close = it.timeZone && (it.kind === "ROUND" || it.kind === "AID") ? closingInstant(it.date, it.timeZone) : null;
                  return (
                    <li key={it.key} className={cn("flex flex-wrap items-center justify-between gap-3 px-4 py-3", u === "past" && "opacity-60")}>
                      <div className="min-w-0">
                        <p className={it.done ? "font-semibold text-muted-foreground line-through" : "font-semibold"}>
                          {it.collegeSlug ? (
                            <Link href={`/colleges/${it.collegeSlug}`} className="hover:underline">
                              {it.collegeName}
                            </Link>
                          ) : null}
                          {it.collegeName ? ": " : ""}
                          {it.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {day(it.date)} · {t(`kind.${it.kind}`)}
                          {close && it.timeZone
                            ? ` · ${t("closes", {
                                time: format.dateTime(close, { timeStyle: "short", timeZone: it.timeZone }),
                                local: format.dateTime(close, { dateStyle: "medium", timeStyle: "short", timeZone: user.timeZone ?? "UTC" }),
                              })}`
                            : ""}
                        </p>
                      </div>
                      <span className="flex items-center gap-2">
                        {!it.done && (
                          <Badge variant={u === "soon" ? "destructive" : u === "past" ? "outline" : "secondary"}>
                            {u === "past" ? t("passed") : t("inDays", { n: days })}
                          </Badge>
                        )}
                        {it.ownId && <OwnDeadlineControls id={it.ownId} done={!!it.done} title={it.title} />}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </Panel>
      )}
    </Container>
  );
}
