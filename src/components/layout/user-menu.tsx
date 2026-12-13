"use client";

import { useTranslations } from "next-intl";
import { ChevronsUpDown, CreditCard, Inbox, LogOut, Settings, Shield } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOutAction } from "@/server/actions/auth";

/** The avatar menu: the account pages (they are not in the sidebar) and sign out. */
export function UserMenu({
  name,
  email,
  isOwner,
  isReviewer = false,
  variant = "avatar",
}: {
  name: string | null;
  email: string | null;
  isOwner: boolean;
  isReviewer?: boolean;
  /** avatar: a round button (top bars). row: avatar, name and email across the sidebar's foot. */
  variant?: "avatar" | "row";
}) {
  const t = useTranslations("nav");
  const initial = (name || email || "?").trim().charAt(0).toUpperCase();
  const avatar = (
    <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-action text-sm font-semibold text-action-foreground">
      {initial}
    </span>
  );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {variant === "row" ? (
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-lg p-2 text-start transition-colors hover:bg-surface-2 focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none data-[state=open]:bg-surface-2"
          >
            {avatar}
            <span className="min-w-0 flex-1">
              {/* The button's name starts with "Account" and still contains the visible text. */}
              <span className="sr-only">{t("account")}: </span>
              <span className="block truncate text-sm font-semibold">{name || email}</span>
              {name && email && <span className="block truncate text-xs text-muted-foreground">{email}</span>}
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          </button>
        ) : (
          <Button variant="ghost" size="icon" className="rounded-full" aria-label={t("account")}>
            {avatar}
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={variant === "row" ? "start" : "end"} side={variant === "row" ? "top" : "bottom"} className={variant === "row" ? "w-[--radix-dropdown-menu-trigger-width] min-w-56" : "w-56"}>
        <DropdownMenuLabel className="font-normal">
          {name && <div className="truncate font-medium">{name}</div>}
          {email && <div className="truncate text-xs text-muted-foreground">{email}</div>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings aria-hidden /> {t("settings")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings/billing">
            <CreditCard aria-hidden /> {t("billing")}
          </Link>
        </DropdownMenuItem>
        {isReviewer && (
          <DropdownMenuItem asChild>
            <Link href="/reviews">
              <Inbox aria-hidden /> {t("reviews")}
            </Link>
          </DropdownMenuItem>
        )}
        {isOwner && (
          <DropdownMenuItem asChild>
            <Link href="/manage">
              <Shield aria-hidden /> {t("manage")}
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <form action={signOutAction}>
          <DropdownMenuItem asChild>
            <button type="submit" className="w-full">
              <LogOut aria-hidden /> {t("signOut")}
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
