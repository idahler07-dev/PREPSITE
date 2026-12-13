import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Page layout kit (layout master plan, section 19 of the Caliber plan).
 *
 * Every page is built from the same few parts so widths, spacing and headings
 * line up everywhere:
 * - Container: the page column. Every page shares one 1120px column, so the
 *   page tabs and every page start at the same left edge. `narrow` keeps the
 *   blocks inside to 720px (forms, settings, editors, reading) without moving
 *   that edge; `wide` is kept as a name for list and dashboard pages.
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

const NARROW = "[&>*]:max-w-[720px]";

/** The page column: one width and one left edge for every page, the same side padding everywhere, blocks spaced 32/40px apart. */
export function Container({ children, className, size = "default" }: { children: ReactNode; className?: string; size?: ContainerSize }) {
  return (
    <div
      data-layout="page"
      data-size={size}
      className={cn("mx-auto w-full max-w-[1120px] space-y-6 px-4 pt-5 pb-12 sm:px-6 lg:space-y-10 lg:px-10 lg:pt-10 lg:pb-16", size === "narrow" && NARROW, className)}
    >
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
    <header data-slot="page-header" className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 lg:mb-8">
      <div className="min-w-0 flex-1 basis-[min(22rem,100%)] space-y-1.5">
        {back && (
          <Link
            href={back.href}
            className="-ms-1 mb-3 flex w-fit items-center gap-1 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
          >
            <ChevronLeft aria-hidden className="size-4" />
            {back.label}
          </Link>
        )}
        {eyebrow && <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>}
        <h1 className="font-display text-[1.5rem] leading-tight font-bold tracking-[-0.025em] text-balance lg:text-[1.875rem]">{title}</h1>
        {description && <p className="max-w-[65ch] text-[15px] text-muted-foreground lg:text-base">{description}</p>}
      </div>
      {/* Phones: actions take the full width under the title. Desktop: they sit on the right. */}
      {actions && <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto max-sm:[&>[data-variant=default]]:flex-1 max-sm:[&>[data-variant=outline]]:flex-1 max-sm:[&>[data-variant=secondary]]:flex-1 max-sm:[&>[data-variant=ghost]]:-ms-3">{actions}</div>}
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
    <section id={id} aria-labelledby={headingId} className={cn("scroll-mt-32 space-y-4", className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 space-y-1">
          <h2 id={headingId} className="text-[17px] font-semibold tracking-tight lg:text-lg">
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
      <aside className={cn("min-w-0 space-y-4 lg:sticky lg:top-10 lg:self-start", asideFirst && "order-1 lg:order-2")}>{aside}</aside>
    </div>
  );
}

/** The one bordered surface for lists and grouped content. `list` adds dividers between rows. */
export function Panel({
  children,
  className,
  list = false,
  as: Tag = "div",
  "aria-label": ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  list?: boolean;
  as?: "div" | "ul" | "ol";
  "aria-label"?: string;
}) {
  return (
    <Tag aria-label={ariaLabel} className={cn("rounded-2xl border bg-surface", list && "divide-y divide-border overflow-hidden", className)}>
      {children}
    </Tag>
  );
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

/**
 * A tinted top band for a Panel that holds a group: the group's name, one line of progress, and its one main action.
 * The rows of the group follow under it (pattern from the practice-page reference, section 19).
 */
export function PanelHeader({
  id,
  title,
  meta,
  action,
  className,
}: {
  id?: string;
  title: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4 border-b bg-surface-2/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-5", className)}>
      <div className="min-w-0 space-y-1">
        <h2 id={id} className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        {meta && <p className="text-sm text-muted-foreground">{meta}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-col sm:flex-row">{action}</div>}
    </div>
  );
}

/**
 * Two or three views of one page (e.g. Reading and Writing | Math), as links so each view has its own address.
 * Styled as a segmented control; the current one carries aria-current.
 */
export function ViewTabs({ items, label, className }: { items: { href: string; label: ReactNode; active: boolean; icon?: ReactNode }[]; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={cn("grid auto-cols-fr grid-flow-col rounded-[10px] bg-surface-2 p-[3px] sm:inline-grid", className)}>
      {items.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          aria-current={it.active ? "page" : undefined}
          className={cn(
            "inline-flex h-9 items-center justify-center gap-2 rounded-[7px] px-4 text-sm font-semibold transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none",
            it.active ? "bg-surface text-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(10_39_66/.06)]" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {it.icon}
          {it.label}
        </Link>
      ))}
    </nav>
  );
}
