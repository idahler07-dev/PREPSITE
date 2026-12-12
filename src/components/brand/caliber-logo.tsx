import { CAP_DOT, MARK_PATHS, WORDMARK_PATH } from "@/components/brand/caliber-art";
import { cn } from "@/lib/utils";

/*
 * Caliber logo (v2, Dec 12 2026): the mark is the tutor's C with a coral "next point" tip,
 * and the graduation cap sits over the i in the wordmark. Colours are the locked palette
 * (src/lib/caliber-palette.ts). Static files for icons and email: public/brand/caliber/.
 * All markup is static geometry from scripts/caliber-brand/build.py (no user input).
 */

const C = { ink: "#0A2742", cyan: "#0596BC", bright: "#22B8DA", coral: "#FF6A45", white: "#FFFFFF" };

type Tone = "light" | "dark" | "mono";
const TONES: Record<Tone, { body: string; tip: string; ink: string }> = {
  light: { body: C.cyan, tip: C.coral, ink: C.ink },
  dark: { body: C.bright, tip: C.coral, ink: C.white },
  mono: { body: "currentColor", tip: "currentColor", ink: "currentColor" },
};

function MarkPaths({ tone }: { tone: Tone }) {
  const t = TONES[tone];
  return (
    <>
      <path d={MARK_PATHS.body} fill={t.body} />
      <path d={MARK_PATHS.tip} fill={t.tip} />
    </>
  );
}

/** The mark alone: the C with its coral tip. */
export function CaliberMark({ tone = "light", className, title }: { tone?: Tone; className?: string; title?: string }) {
  return (
    <svg viewBox="12 12 96 96" className={cn("size-8 shrink-0", className)} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <MarkPaths tone={tone} />
    </svg>
  );
}

/** Mark + "Caliber" with the cap over the i. Set the height with className (e.g. h-8); width follows. */
export function CaliberLogo({ tone = "light", className }: { tone?: Tone; className?: string }) {
  const t = TONES[tone];
  const capDot = CAP_DOT.split("%INK%").join(t.ink).split("%ACCENT%").join(t.tip);
  return (
    <svg viewBox="0 0 275.3 78" className={cn("h-8 w-auto shrink-0 overflow-visible", className)} role="img" aria-label="Caliber">
      <g transform="translate(19 6.5) scale(0.7)">
        <MarkPaths tone={tone} />
      </g>
      <path d={WORDMARK_PATH} fill={t.ink} />
      <g dangerouslySetInnerHTML={{ __html: capDot }} />
    </svg>
  );
}
