import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-semibold whitespace-nowrap transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-primary-soft text-primary [a&]:hover:bg-primary-soft/80",
        solid: "bg-action text-action-foreground",
        soft: "bg-primary-soft text-primary",
        secondary: "bg-surface-2 text-muted-foreground [a&]:hover:bg-surface-2/90",
        accent: "bg-accent text-accent-foreground",
        "accent-soft": "bg-accent-soft text-accent-ink",
        success: "bg-correct-soft text-correct-ink",
        warning: "bg-warning-soft text-warning-ink",
        destructive: "bg-danger-soft text-danger-ink focus-visible:ring-destructive/20",
        outline: "border-border text-foreground [a&]:hover:bg-surface-2 [a&]:hover:text-foreground",
        ghost: "[a&]:hover:bg-surface-2 [a&]:hover:text-foreground",
        link: "text-primary underline-offset-4 [a&]:hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
