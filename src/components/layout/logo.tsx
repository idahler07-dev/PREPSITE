import siteConfig from "@site";
import { CaliberLogo, CaliberMark } from "@/components/brand/caliber";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** The Caliber logo as a home link. `compact` shows Cal (the mark) only. */
export function Logo({ className, href = "/", compact = false }: { className?: string; href?: string; compact?: boolean }) {
  return (
    <Link
      href={href}
      aria-label={siteConfig.name}
      className={cn("inline-flex items-center rounded-md outline-offset-4", className)}
    >
      {compact ? <CaliberMark className="h-8" /> : <CaliberLogo className="h-7" />}
    </Link>
  );
}
