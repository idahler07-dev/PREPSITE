/**
 * "Rank my list": the student picks between two colleges at a time.
 * Ratings use a simple Elo update; the order is the ratings, highest first.
 */
export type Ratings = Record<string, number>;

const K = 32;

export function initialRatings(ids: string[]): Ratings {
  return Object.fromEntries(ids.map((id) => [id, 1000]));
}

export function applyChoice(r: Ratings, winner: string, loser: string): Ratings {
  const rw = r[winner] ?? 1000;
  const rl = r[loser] ?? 1000;
  const ew = 1 / (1 + 10 ** ((rl - rw) / 400));
  return { ...r, [winner]: rw + K * (1 - ew), [loser]: rl - K * (1 - ew) };
}

/** Every pair once, in a stable order (n·(n−1)/2 questions). */
export function allPairs(ids: string[]): [string, string][] {
  const pairs: [string, string][] = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) pairs.push([ids[i]!, ids[j]!]);
  return pairs;
}

export function orderByRatings(r: Ratings): string[] {
  return Object.entries(r)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([id]) => id);
}
