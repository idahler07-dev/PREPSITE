"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

const KEY_MAC = "⌘K";
const KEY_PC = "Ctrl K";

/** Opens the palette; shows the shortcut on wide screens. */
export function CommandPaletteButton({ className, variant = "pill" }: { className?: string; variant?: "pill" | "sidebar" | "icon" }) {
  const t = useTranslations("command");
  const [mac, setMac] = useState(false);
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), []);
  const open = () => {
    window.dispatchEvent(new Event("open-command-palette-request"));
    window.dispatchEvent(new Event("open-command-palette"));
  };
  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={open}
        aria-label={t("placeholderShort")}
        className={cn(
          "flex size-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-surface-2 focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none",
          className,
        )}
      >
        <Search className="size-5" aria-hidden />
      </button>
    );
  }
  if (variant === "sidebar") {
    return (
      <button
        type="button"
        onClick={open}
        className={cn(
          "flex h-9 w-full items-center gap-2 rounded-lg border bg-background px-2.5 text-sm text-muted-foreground transition-colors hover:border-input hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none",
          className,
        )}
      >
        <Search className="size-4" aria-hidden />
        <span className="flex-1 text-start">{t("placeholderShort")}</span>
        <kbd className="rounded border bg-surface px-1.5 font-sans text-[11px] font-medium">{mac ? KEY_MAC : KEY_PC}</kbd>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={open}
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-full border bg-surface px-3 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none",
        className,
      )}
    >
      <Search className="size-4" aria-hidden />
      {/* Visible on wide screens; screen-reader-only on small ones (the name always matches the text). */}
      <span className="sr-only lg:not-sr-only">{t("placeholderShort")}</span>
      <kbd className="hidden lg:inline-flex">{mac ? KEY_MAC : KEY_PC}</kbd>
    </button>
  );
}
