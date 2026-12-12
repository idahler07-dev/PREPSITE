import { getFormatter, getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { ReportButtons } from "@/components/admin/college-editor";
import { requireOwner } from "@/server/auth/session";

export default async function CollegeReportsPage() {
  await requireOwner();
  const t = await getTranslations("adm.manage.reports");
  const format = await getFormatter();
  const reports = await db.collegeReport.findMany({
    where: { status: "OPEN" },
    orderBy: { createdAt: "asc" },
    include: { college: { select: { id: true, name: true } }, user: { select: { name: true, email: true } } },
  });
  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />
      {reports.length === 0 ? (
        <p className="text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-2xl border bg-surface">
          {reports.map((r) => (
            <li key={r.id} className="space-y-2 p-4">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <Link href={`/manage/colleges/${r.college.id}`} className="font-medium underline underline-offset-2">
                  {r.college.name}
                </Link>
                <span className="text-muted-foreground">{r.field}</span>
                <span className="text-muted-foreground">{format.dateTime(r.createdAt, { dateStyle: "medium" })}</span>
                {r.user && <span className="text-muted-foreground">{t("by", { name: r.user.name ?? r.user.email ?? "" })}</span>}
              </div>
              <p className="whitespace-pre-wrap text-sm">{r.message}</p>
              <ReportButtons reportId={r.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
