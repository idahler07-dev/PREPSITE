/** Pure helpers for the app navigation. */

export interface NavMatchItem {
  href: string;
  /** Other paths that count as this item. */
  match?: string[];
}

export function pathMatches(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The one item for this path: when several match (/colleges and /colleges/list), the longest path wins. */
export function activeItemHref(pathname: string, items: NavMatchItem[]) {
  let best: { href: string; len: number } | null = null;
  for (const i of items) {
    for (const h of [i.href, ...(i.match ?? [])]) {
      if (pathMatches(pathname, h) && (!best || h.length > best.len)) best = { href: i.href, len: h.length };
    }
  }
  return best?.href ?? null;
}
