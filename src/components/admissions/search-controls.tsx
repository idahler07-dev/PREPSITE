"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

/** A GET form that runs again as soon as a filter or the sort changes. Typing in a text box waits for Enter. */
export function AutoSubmitForm({ children, className, label }: { children: ReactNode; className?: string; label: string }) {
  return (
    <form
      method="get"
      className={className}
      aria-label={label}
      onChange={(e) => {
        const el = e.target as HTMLElement;
        if (el instanceof HTMLSelectElement) {
          // Start from the first page whenever a filter changes.
          const page = el.form?.querySelector<HTMLInputElement>("input[name=page]");
          if (page) page.value = "1";
          el.form?.requestSubmit();
        }
      }}
    >
      {children}
    </form>
  );
}

/** The results list as a compare form: the Compare bar shows only once something is ticked. */
export function CompareForm({ children, max }: { children: ReactNode; max: number }) {
  const t = useTranslations("adm.search");
  const [n, setN] = useState(0);
  return (
    <form
      method="get"
      action="/colleges/compare"
      className="space-y-4"
      onChange={(e) => setN(e.currentTarget.querySelectorAll("input[name=c]:checked").length)}
    >
      {children}
      {n > 0 && (
        <div className="sticky bottom-20 z-10 lg:bottom-4">
          <div className="mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border bg-surface px-4 py-2.5 shadow-[var(--glass-shadow)]">
            <p className="text-sm" role="status">
              {t("selected", { n, max })}
            </p>
            <Button type="submit" size="sm" disabled={n < 2 || n > max}>
              {t("compare")}
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
