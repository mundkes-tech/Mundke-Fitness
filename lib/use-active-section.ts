"use client";

import { useSyncExternalStore } from "react";
import { HASH_EVENT, parseHash } from "@/lib/hash";
import { SECTIONS } from "@/lib/sections";

/**
 * One shared IntersectionObserver for the dot rail, the dock and the hash:
 * - `sections`: the sections really on the page, in page order, without
 *   those marked `data-section-empty` (their data is missing);
 * - `active`: the section crossing the middle of the screen.
 * While the visitor scrolls, the hash follows the active section with
 * history.replaceState (no new history entries). It is left alone while a
 * panel is open, for a moment after a link was followed, and when the hash
 * already points into the active section (hints such as #diet?type=jain).
 */

export type PageSection = { id: string; label: string };
type Snapshot = { sections: PageSection[]; active: string | null };

const labels = new Map<string, string>(SECTIONS.map((s) => [s.id, s.label]));
const EMPTY: Snapshot = { sections: [], active: null };

let snapshot: Snapshot = EMPTY;
const listeners = new Set<() => void>();
let teardown: (() => void) | null = null;
let quietUntil = 0;

function emit(next: Snapshot) {
  snapshot = next;
  listeners.forEach((listener) => listener());
}

function syncHash(active: string | null) {
  if (!active || Date.now() < quietUntil || document.querySelector("dialog[open]")) return;
  const current = parseHash(window.location.hash).id;
  if (current === active) return;
  const base = `${window.location.pathname}${window.location.search}`;
  history.replaceState(history.state, "", active === "hero" ? base : `${base}#${active}`);
}

function start() {
  const visible = new Map<string, number>();
  let observed: HTMLElement[] = [];

  const pick = () => {
    let best: string | null = null;
    let bestRatio = 0;
    for (const [id, ratio] of visible) if (ratio > bestRatio) [best, bestRatio] = [id, ratio];
    if (best !== snapshot.active) {
      emit({ ...snapshot, active: best });
      syncHash(best);
    }
  };

  // A thin band across the middle of the screen: the section under it is active.
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = (entry.target as HTMLElement).id;
        if (entry.isIntersecting) visible.set(id, entry.intersectionRect.height || 1);
        else visible.delete(id);
      }
      pick();
    },
    { rootMargin: "-45% 0px -45% 0px" },
  );

  const scan = () => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-section]")];
    const same = els.length === observed.length && els.every((el, i) => el === observed[i]);
    const sections = els
      .filter((el) => !el.hasAttribute("data-section-empty"))
      .map((el) => ({ id: el.id, label: el.dataset.label ?? labels.get(el.id) ?? el.id }));
    if (!same) {
      observed.forEach((el) => io.unobserve(el));
      els.forEach((el) => io.observe(el));
      observed = els;
    }
    const changed = sections.length !== snapshot.sections.length || sections.some((s, i) => s.id !== snapshot.sections[i]?.id);
    if (changed) emit({ ...snapshot, sections });
  };

  let pending = 0;
  const mo = new MutationObserver(() => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(scan);
  });
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-section-empty"] });

  const quiet = () => {
    quietUntil = Date.now() + 1800;
  };
  window.addEventListener(HASH_EVENT, quiet);
  scan();

  return () => {
    io.disconnect();
    mo.disconnect();
    cancelAnimationFrame(pending);
    window.removeEventListener(HASH_EVENT, quiet);
  };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) teardown = start();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      teardown?.();
      teardown = null;
      snapshot = EMPTY;
    }
  };
}

/** Pauses the hash sync, e.g. while the tour scrolls. */
export function quietHashSync(ms: number) {
  quietUntil = Date.now() + ms;
}

export function useActiveSection(): Snapshot {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => EMPTY,
  );
}
