import { Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";

/**
 * One family for the whole interface: Plus Jakarta Sans (body, headings and
 * numbers, with tabular figures where they change). Latin + Latin Extended for
 * names like Oʻgʻiloy.
 */
export const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-jakarta",
});

/** Reading passages only, so long text reads like the printed test. */
export const sourceSerif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-source-serif",
  // Only practice and lesson screens use it.
  preload: false,
});
