"use client";

import { ToggleSwitch } from "@/components/ui/toggle-switch";

/** Dark mode on/off: a plain switch. `size` is kept for older call sites and ignored. */
export function DayNightSwitch({ dark, onChange, label }: { dark: boolean; onChange: (dark: boolean) => void; label: string; size?: number }) {
  return <ToggleSwitch checked={dark} onChange={onChange} label={label} />;
}
