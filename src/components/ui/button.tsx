import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

/**
 * Buttons (Caliber). Default is ink: the one main action on a screen, with a
 * 2px darker edge that flattens on press. Brand is cyan for "start" actions
 * like practice. Secondary/outline are white with a hairline. Accent (coral)
 * is for upgrades and wins only.
 */
const press =
  "motion-safe:active:translate-y-px transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-out"

const buttonVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-sans text-sm font-semibold whitespace-nowrap outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/35 focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: `${press} bg-action text-action-foreground shadow-[0_2px_0_var(--action-edge)] hover:bg-action-hover active:shadow-none`,
        brand: `${press} bg-primary text-primary-foreground shadow-[0_2px_0_var(--primary-edge)] hover:bg-primary-hover active:shadow-none`,
        secondary: `${press} border border-border bg-surface text-foreground shadow-xs hover:border-input/60 hover:bg-surface-2`,
        outline: `${press} border border-border bg-surface text-foreground shadow-xs hover:border-input/60 hover:bg-surface-2`,
        ghost: "transition-colors text-muted-foreground hover:bg-surface-2 hover:text-foreground",
        accent: `${press} bg-accent text-accent-foreground shadow-[0_2px_0_var(--accent-ink)] hover:brightness-105 active:shadow-none`,
        destructive: `${press} bg-destructive text-destructive-foreground shadow-[0_2px_0_color-mix(in_oklab,var(--destructive),black_25%)] hover:brightness-110 active:shadow-none focus-visible:ring-destructive/40`,
        link: "h-auto px-0 font-semibold text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 has-[>svg]:px-3.5",
        xs: "h-7 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-12 px-6 text-[0.9375rem] has-[>svg]:px-5",
        icon: "size-10",
        "icon-xs": "size-7 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9 rounded-md",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
