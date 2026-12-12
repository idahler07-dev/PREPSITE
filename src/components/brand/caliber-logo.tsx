import { MARK_PATHS, WORDMARK_PATHS } from "@/components/brand/caliber-art";
import { cn } from "@/lib/utils";

/*
 * Caliber logo: a graduation cap on the C, with a coral tassel and a coral i-dot.
 * Colours are the locked palette (src/lib/caliber-palette.ts). Static SVG for the
 * places that need files: public/brand/caliber/.
 */

const C = { ink: "#0A2742", cyan: "#0596BC", bright: "#22B8DA", coral: "#FF6A45", white: "#FFFFFF" };

type Tone = "light" | "dark" | "mono";
const TONES: Record<Tone, { c: string; cap: string; tassel: string; word: string; dot: string }> = {
  light: { c: C.cyan, cap: C.ink, tassel: C.coral, word: C.ink, dot: C.coral },
  dark: { c: C.bright, cap: C.white, tassel: C.coral, word: C.white, dot: C.coral },
  mono: { c: "currentColor", cap: "currentColor", tassel: "currentColor", word: "currentColor", dot: "currentColor" },
};

function MarkPaths({ tone }: { tone: Tone }) {
  const t = TONES[tone];
  return (
    <>
      <path d={MARK_PATHS.c} fill={t.c} />
      <path d={MARK_PATHS.cap} fill={t.cap} />
      <path d={MARK_PATHS.tassel} fill={t.tassel} />
    </>
  );
}

/** The mark alone (cap on the C). */
export function CaliberMark({ tone = "light", className, title }: { tone?: Tone; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={cn("size-8 shrink-0", className)} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <MarkPaths tone={tone} />
    </svg>
  );
}

/** Mark + "Caliber" wordmark. Set the height with className (e.g. h-8); width follows. */
export function CaliberLogo({ tone = "light", className }: { tone?: Tone; className?: string }) {
  const t = TONES[tone];
  return (
    <svg viewBox="0 0 275.3 78" className={cn("h-8 w-auto shrink-0 overflow-visible", className)} role="img" aria-label="Caliber">
      <g transform="translate(-9.73 -12.38) scale(0.79)">
        <MarkPaths tone={tone} />
      </g>
      <path d={WORDMARK_PATHS.word} fill={t.word} />
      <path d={WORDMARK_PATHS.dot} fill={t.dot} />
    </svg>
  );
}
