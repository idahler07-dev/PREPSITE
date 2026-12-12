import siteConfig from "@site";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Plain wordmark until the final brand is chosen: a small square mark + the name.
 * `compact` shows the mark only.
 */
export function Logo({ className, href = "/", compact = false }: { className?: string; href?: string; compact?: boolean }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2 rounded-md text-[1.25rem] leading-none", className)}>
      <span aria-hidden className="grid size-7 place-items-center rounded-lg bg-primary font-display text-sm font-extrabold text-primary-foreground">
        {siteConfig.name.charAt(0).toUpperCase()}
      </span>
      {!compact && (
        <span className="font-display font-bold tracking-[-0.02em] text-foreground">{siteConfig.name}</span>
      )}
      {compact && <span className="sr-only">{siteConfig.name}</span>}
    </Link>
  );
}
