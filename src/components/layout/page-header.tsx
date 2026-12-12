import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Page layout kit (layout master plan, section 19 of the Caliber plan).
 *
 * Every page is built from the same few parts so widths, spacing and headings
 * line up everywhere:
 * - Container: the page column. Pick a width by what the page holds:
 *   narrow (720px) for forms, settings, editors and reading; default (1080px)
 *   for lists and most pages; wide (1280px) for dashboards, search and tables.
 * - PageHeader: one title, at most one short line of description, actions on the right.
 * - Section: a titled block inside a page; sections sit 32px (phones) / 40px apart.
 * - Split: the main column plus a side column that stays in view on large screens.
 * - Panel: the one bordered surface for lists and grouped content.
 * - Facts: label/value pairs for key numbers and dates.
 *
 * Colours, fonts and radii come from the design tokens in globals.css, so the
 * brand board can change them without touching layout.
 */

export type ContainerSize = "narrow" | "default" | "wide";

const WIDTHS: Record<ContainerSize, string> = {
  narrow: "max-w-[720px]",
  default: "max-w-[1080px]",
  wide: "max-w-[1280px]",
};

/** The page column: one width per page type, the same side padding everywhere, blocks spaced 32/40px apart. */
export function Container({ children, className, size = "default" }: { children: ReactNode; className?: string; size?: ContainerSize }) {
  return (
    <div data-layout="page" data-size={size} className={cn("mx-auto w-full space-y-8 px-4 pt-6 pb-16 sm:px-6 lg:space-y-10 lg:px-10 lg:pt-10", WIDTHS[size], className)}>
      {children}
    </div>
  );
}

/**
 * Page header: title, one short line of description (under ~90 characters), actions on the right.
 * Details belong in the page, not the header.
 */
export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
  back,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
  /** A link back to the parent page, shown above the title. */
  back?: { href: string; label: string };
}) {
  return (
    <header data-slot="page-header" className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0 flex-1 basis-[min(22rem,100%)] space-y-1.5">
        {back && (
          <Link
            href={back.href}
            className="-ms-1 mb-1 inline-flex items-center gap-1 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
          >
            <ChevronLeft aria-hidden className="size-4" />
            {back.label}
          </Link>
        )}
        {eyebrow && <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>}
        <h1 className="font-display text-[1.75rem] leading-tight font-bold tracking-tight text-balance lg:text-[2rem]">{title}</h1>
        {description && <p className="max-w-[65ch] text-base text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** A titled block inside a page: one h2, an optional one-line description and an optional action on the right. */
export function Section({
  id,
  title,
  description,
  action,
  children,
  className,
}: {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const headingId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={headingId} className={cn("scroll-mt-24 space-y-4", className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 space-y-1">
          <h2 id={headingId} className="text-lg font-semibold tracking-tight">
            {title}
          </h2>
          {description && <p className="max-w-[65ch] text-sm text-muted-foreground">{description}</p>}
        </div>
        {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
      </div>
      {children}
    </section>
  );
}

/** Detail pages: the main column and a 320px side column that stays in view on large screens. On phones the side comes first when `asideFirst`. */
export function Split({ children, aside, asideFirst = false, className }: { children: ReactNode; aside: ReactNode; asideFirst?: boolean; className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10", className)}>
      <div className={cn("min-w-0 space-y-8 lg:space-y-10", asideFirst && "order-2 lg:order-1")}>{children}</div>
      <aside className={cn("min-w-0 space-y-4 lg:sticky lg:top-24 lg:self-start", asideFirst && "order-1 lg:order-2")}>{aside}</aside>
    </div>
  );
}

/** The one bordered surface for lists and grouped content. `list` adds dividers between rows. */
export function Panel({ children, className, list = false, as: Tag = "div" }: { children: ReactNode; className?: string; list?: boolean; as?: "div" | "ul" | "ol" }) {
  return <Tag className={cn("rounded-2xl border bg-surface", list && "divide-y divide-border overflow-hidden", className)}>{children}</Tag>;
}

/** Label/value pairs for key facts (cost, dates, scores), two to a row. */
export function Facts({ items, className }: { items: { label: ReactNode; value: ReactNode }[]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-x-6 gap-y-4", className)}>
      {items.map((f, i) => (
        <div key={i} className="min-w-0">
          <dt className="text-sm text-muted-foreground">{f.label}</dt>
          <dd className="mt-0.5 font-semibold break-words">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}
