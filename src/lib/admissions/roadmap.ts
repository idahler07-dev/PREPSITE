/** The five-step roadmap on Home. Each step is done, current or later. */
export const ROADMAP_STEPS = ["PROFILE", "SAT", "LIST", "ESSAYS", "APPLY"] as const;
export type RoadmapStep = (typeof ROADMAP_STEPS)[number];

export interface RoadmapInput {
  onboarded: boolean;
  /** Reached the target score (estimate or official) */
  satDone: boolean;
  listSize: number;
  essaysDone: number;
  submitted: number;
}

export function roadmap(input: RoadmapInput): { step: RoadmapStep; state: "done" | "current" | "later" }[] {
  const done: Record<RoadmapStep, boolean> = {
    PROFILE: input.onboarded,
    SAT: input.satDone,
    LIST: input.listSize >= 6,
    ESSAYS: input.essaysDone >= 1,
    APPLY: input.submitted > 0 && input.submitted >= input.listSize,
  };
  let current = false;
  return ROADMAP_STEPS.map((step) => {
    if (done[step]) return { step, state: "done" as const };
    if (!current) {
      current = true;
      return { step, state: "current" as const };
    }
    return { step, state: "later" as const };
  });
}
