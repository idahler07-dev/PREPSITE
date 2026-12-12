import type { ReactNode } from "react";

/**
 * Tags for rich text in en.json, so emphasis is chosen in one place
 * (one emphasis per marketing headline; never in tests). Works in server and
 * client components: t.rich(key, emphasis).
 *   <i>word</i>        Instrument Serif italic, same size, primary color
 *   <hl>word</hl>      bold, primary color
 *   <b>word</b>        bold (key numbers in stats and results)
 *   <grad>word</grad>  primary color (kept for older copy)
 */
export const emphasis = {
  i: (chunks: ReactNode) => <em className="text-primary not-italic">{chunks}</em>,
  hl: (chunks: ReactNode) => <strong className="font-bold text-primary">{chunks}</strong>,
  b: (chunks: ReactNode) => <strong className="font-bold">{chunks}</strong>,
  grad: (chunks: ReactNode) => <span className="text-primary">{chunks}</span>,
};
