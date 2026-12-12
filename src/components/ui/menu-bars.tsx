import { Menu, X } from "lucide-react";

/** The menu icon: three bars, or a cross when `open`. */
export function MenuBars({ open = false }: { open?: boolean }) {
  const Icon = open ? X : Menu;
  return <Icon className="size-[22px]" aria-hidden />;
}
