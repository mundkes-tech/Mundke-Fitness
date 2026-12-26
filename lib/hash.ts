/**
 * In-page links with hints. A link can carry hint parameters after the
 * section id, inside the hash:
 *
 *   #trial?plan=quarterly&programme=strength-training&diet=1&type=jain
 *   #diet?type=jain&goal=general
 *
 * The part before "?" is the element id to scroll to; the rest are HINTS for
 * the form or the diet explorer, which validate them against their own lists
 * and ignore anything unknown. Hints never change prices or offers.
 *
 * Links are rendered as plain `href="#trial"` anchors with the full hash in
 * `data-hash`, so they scroll natively without JavaScript; with JavaScript,
 * components/onepage/HashNav.tsx writes the full hash and tells listeners.
 */

export type HashTarget = { id: string; params: URLSearchParams };

/** Splits "#trial?plan=x" (or "trial?plan=x") into its id and parameters. */
export function parseHash(hash: string): HashTarget {
  const raw = hash.replace(/^#/, "");
  const q = raw.indexOf("?");
  const id = decodeURIComponent(q === -1 ? raw : raw.slice(0, q));
  const params = new URLSearchParams(q === -1 ? "" : raw.slice(q + 1));
  return { id, params };
}

/** "#trial" plus hint parameters; empty values are left out. */
export function buildHash(id: string, params: Record<string, string | null | undefined> = {}): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
  const query = search.toString();
  return query ? `#${id}?${query}` : `#${id}`;
}

/**
 * Props for an in-page link from a full hash ("#trial?plan=x"): a plain
 * href="#trial" that scrolls without JavaScript, plus data-hash with the
 * hints for HashNav.
 */
export function inPageLink(full: string): { href: string; "data-hash"?: string } {
  const { id } = parseHash(full);
  return full === `#${id}` ? { href: full } : { href: `#${id}`, "data-hash": full };
}

/** Fired on window whenever HashNav applies a hash (click, load or history). */
export const HASH_EVENT = "gym:hash";

export type HashEventDetail = HashTarget & { hash: string };

/** A parameter is used only when it appears exactly once. */
export function singleParam(params: URLSearchParams, key: string): string | null {
  const values = params.getAll(key);
  return values.length === 1 ? values[0].trim().toLowerCase() : null;
}

let lastHash = "";

/** HashNav records the hash it is leaving, so a panel can return to it on close. */
export function rememberHash(hash: string) {
  lastHash = hash;
}

export function previousHash(): string {
  return lastHash;
}
