import { z } from "zod";

export function wordCount(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

/**
 * AI essay feedback comes back in fixed parts. It comments; it never writes
 * or rewrites the essay (the prompt says so and the schema has no field for it).
 */
export const essayFeedbackSchema = z.object({
  answersPrompt: z.string(),
  strengths: z.array(z.string()).max(5),
  /** Parts that are unclear or generic, quoted briefly with why */
  unclear: z.array(z.string()).max(5),
  /** What only this student could say: questions to push further */
  questionsToAsk: z.array(z.string()).max(5),
  structure: z.string(),
  length: z.string(),
  /** The one change that would help most */
  nextStep: z.string(),
});
export type EssayFeedbackParts = z.infer<typeof essayFeedbackSchema>;

export const essayFeedbackJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["answersPrompt", "strengths", "unclear", "questionsToAsk", "structure", "length", "nextStep"],
  properties: {
    answersPrompt: { type: "string" },
    strengths: { type: "array", items: { type: "string" } },
    unclear: { type: "array", items: { type: "string" } },
    questionsToAsk: { type: "array", items: { type: "string" } },
    structure: { type: "string" },
    length: { type: "string" },
    nextStep: { type: "string" },
  },
} as const;

/** Feedback without AI (no API key): counts and simple checks only, clearly labelled. */
export function basicFeedback(content: string, wordLimit: number | null): EssayFeedbackParts {
  const words = wordCount(content);
  const paragraphs = content.split(/\n\s*\n/).filter((p) => p.trim()).length;
  const sentences = content.split(/[.!?]+\s/).filter((s) => s.trim());
  const longest = sentences.reduce((m, s) => Math.max(m, wordCount(s)), 0);
  const iCount = (content.match(/\bI\b/g) ?? []).length;
  return {
    answersPrompt: "",
    strengths: [],
    unclear: longest > 40 ? [`One sentence runs ${longest} words; long sentences are hard to follow.`] : [],
    questionsToAsk: [],
    structure: `${paragraphs} paragraph${paragraphs === 1 ? "" : "s"}, ${sentences.length} sentences. ${iCount === 0 && words > 50 ? "The essay never says “I”; admissions readers want to hear you." : ""}`.trim(),
    length: wordLimit ? `${words} of ${wordLimit} words${words > wordLimit ? " (over the limit)" : ""}.` : `${words} words.`,
    nextStep: "",
  };
}
