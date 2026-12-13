import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Cal, the Caliber tutor: a glass orb with ink eyes. The mood changes only the
 * eyes, so Cal stays recognisable at every size. Static artwork, no user input.
 */
export type CalMood = "calm" | "happy" | "thinking" | "wow" | "focused" | "oops" | "love";

const INK = "#0A2742";

const EYES: Record<CalMood, string> = {
  calm: `<path d="M64 86V74M96 86V74" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>`,
  happy: `<path d="M55 85C56 79 58.5 75.5 64 75.5S72 79 73 85M87 85C88 79 90.5 75.5 96 75.5S104 79 105 85" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round"/>`,
  thinking: `<path d="M69 70L69 80M101 65L101 80" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>`,
  wow: `<path d="M64 80h0M96 80h0" stroke="${INK}" stroke-width="19" stroke-linecap="round"/>`,
  focused: `<path d="M64 78L64 84M96 78L96 84" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M57 73L70 75M103 73L90 75" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  oops: `<path d="M58 72L69 80L58 88M102 72L91 80L102 88" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
  love: `<path d="M64 88C51 80 57 69 64 75.5C71 69 77 80 64 88ZM96 88C83 80 89 69 96 75.5C103 69 109 80 96 88Z" fill="${INK}"/>`,
};

function body(id: string, mood: CalMood) {
  return `<defs>
<radialGradient id="${id}b" cx="50%" cy="80%" r="88%" fx="50%" fy="96%"><stop offset="0" stop-color="#FFF"/><stop offset=".28" stop-color="#D9F7FD"/><stop offset=".58" stop-color="#86E1F3"/><stop offset=".84" stop-color="#22B8DA"/><stop offset="1" stop-color="#0596BC"/></radialGradient>
<radialGradient id="${id}r"><stop offset=".8" stop-color="#0596BC" stop-opacity="0"/><stop offset="1" stop-color="#0596BC" stop-opacity=".35"/></radialGradient>
<radialGradient id="${id}s"><stop offset="0" stop-color="#05789A" stop-opacity=".35"/><stop offset="1" stop-color="#05789A" stop-opacity="0"/></radialGradient>
<filter id="${id}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
</defs>
<ellipse class="cal-shadow" cx="80" cy="141" rx="40" ry="7" fill="url(#${id}s)"/>
<g class="cal-body">
<circle cx="80" cy="80" r="52" fill="url(#${id}b)"/>
<circle cx="80" cy="80" r="52" fill="url(#${id}r)"/>
<ellipse cx="80" cy="111" rx="26" ry="11" fill="#FFF" opacity=".75" filter="url(#${id}g)"/>
<ellipse cx="58" cy="48.5" rx="5.5" ry="2.7" fill="#FFF" opacity=".85" transform="rotate(-38 58 48.5)"/>
<circle cx="80" cy="80" r="51.5" fill="none" stroke="#047C9E" stroke-opacity=".55"/>
<g class="cal-eyes">${EYES[mood]}</g>
</g>`;
}

/** Cal the tutor. `animate` adds a slow float and blink (off for reduced motion). */
export function Cal({ mood = "calm", animate = false, className, title }: { mood?: CalMood; animate?: boolean; className?: string; title?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9-]/g, "");
  return (
    <svg
      viewBox="20 20 120 132"
      className={cn("size-16 shrink-0 overflow-visible", animate && "cal-animate", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: body(`cal${id}`, mood) }}
    />
  );
}
