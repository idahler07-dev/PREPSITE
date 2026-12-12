import { z } from "zod";

/** The counselor answers in fixed parts: a reply and actions the student can tap. */
export const counselorReplySchema = z.object({
  reply: z.string(),
  suggestions: z
    .array(
      z.object({
        type: z.enum(["ADD_COLLEGE", "ADD_DEADLINE"]),
        collegeName: z.string().optional(),
        title: z.string().optional(),
        dueOn: z.string().optional(),
      }),
    )
    .max(5),
});
export type CounselorReply = z.infer<typeof counselorReplySchema>;

export const counselorReplyJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["reply", "suggestions"],
  properties: {
    reply: { type: "string" },
    suggestions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["type"],
        properties: {
          type: { type: "string", enum: ["ADD_COLLEGE", "ADD_DEADLINE"] },
          collegeName: { type: "string" },
          title: { type: "string" },
          dueOn: { type: "string", description: "YYYY-MM-DD" },
        },
      },
    },
  },
} as const;

export const counselorMessageSchema = z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) });
export type CounselorMessage = z.infer<typeof counselorMessageSchema>;

/** Keep the last turns of the chat, newest last, within a size budget. */
export function trimHistory(messages: CounselorMessage[], maxTurns = 12, maxChars = 12_000): CounselorMessage[] {
  const out: CounselorMessage[] = [];
  let size = 0;
  for (let i = messages.length - 1; i >= 0 && out.length < maxTurns; i--) {
    size += messages[i]!.content.length;
    if (size > maxChars) break;
    out.unshift(messages[i]!);
  }
  return out;
}
