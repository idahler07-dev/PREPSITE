import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/server/auth/session";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";

export default async function NotFound() {
  const t = await getTranslations("errors");
  const user = await getCurrentUser();
  return (
    <main id="main" className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-section-tint px-6 py-16 text-center">
      <Logo href={user ? "/home" : "/"} />
      <p className="font-mono text-small font-semibold text-primary">404</p>
      <h1 className="max-w-[20ch] text-h2 font-extrabold lg:text-h1">{t("notFoundTitle")}</h1>
      <p className="max-w-[46ch] text-lead text-muted-foreground">{t("notFoundBody")}</p>
      <Button asChild size="lg" className="rounded-full">
        <Link href={user ? "/home" : "/"}>{user ? t("goDashboard") : t("goHome")}</Link>
      </Button>
    </main>
  );
}
