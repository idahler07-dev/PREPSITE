"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useRouter } from "@/i18n/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const CloseContext = createContext<() => void>(() => {});

/** Lets a form inside an AddDialog close it after a successful save (the page is refreshed too). */
export function useCloseDialog() {
  return useContext(CloseContext);
}

/**
 * A "+ Add" button that opens its form in a dialog, so pages lead with what the
 * student already has instead of an empty form.
 */
export function AddDialog({
  label,
  title,
  description,
  children,
  variant = "default",
  icon = true,
}: {
  label: string;
  title: string;
  description?: string;
  children: ReactNode;
  variant?: "default" | "outline" | "secondary" | "ghost";
  /** Show the plus sign; turn off for "Edit" buttons. */
  icon?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  // Closing unmounts the form, which drops the form's own pending refresh, so refresh from here.
  const close = () => {
    setOpen(false);
    router.refresh();
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant}>
          {icon && <Plus aria-hidden />}
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : <DialogDescription className="sr-only">{title}</DialogDescription>}
        </DialogHeader>
        <CloseContext.Provider value={close}>{children}</CloseContext.Provider>
      </DialogContent>
    </Dialog>
  );
}
