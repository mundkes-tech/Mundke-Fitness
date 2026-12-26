"use client";

import { useEffect } from "react";
import { HASH_EVENT, parseHash, rememberHash, type HashEventDetail } from "@/lib/hash";
import { renderSectionsUpTo, scrollToElement } from "@/lib/scroll-to";

/** Old page URLs redirect to "/?plan=x#trial": these query hints move into the hash. */
const LEGACY_HINTS: Record<string, string[]> = {
  trial: ["plan", "programme", "diet", "type"],
  diet: ["type", "goal"],
};

function announce(hash: string) {
  const target = parseHash(hash);
  const detail: HashEventDetail = { ...target, hash };
  window.dispatchEvent(new CustomEvent(HASH_EVENT, { detail }));
  return target;
}

/** Moves keyboard focus to the target without scrolling, like a native in-page link. */
function focusTarget(el: HTMLElement) {
  if (el instanceof HTMLDialogElement) return;
  if (!el.hasAttribute("tabindex") && !el.matches("a[href], button, input, select, textarea")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/** Waits for a streamed element (database sections arrive after the shell). */
function whenPresent(id: string, done: (el: HTMLElement) => void, timeout = 8000) {
  const found = document.getElementById(id);
  if (found) return done(found);
  const observer = new MutationObserver(() => {
    const el = document.getElementById(id);
    if (!el) return;
    observer.disconnect();
    clearTimeout(timer);
    // One frame later, so content streamed in the same chunk has laid out.
    requestAnimationFrame(() => done(el));
  });
  observer.observe(document.body, { childList: true, subtree: true });
  const timer = setTimeout(() => observer.disconnect(), timeout);
}

/**
 * One handler for every in-page link on "/":
 * - clicks on `a[href^="#"]` scroll smoothly (Lenis or native, instant with
 *   reduced motion), push the full hash (including hints from `data-hash`)
 *   and tell listeners (forms, explorer, panels) through HASH_EVENT;
 * - on load, the hash is applied once its target has streamed in;
 * - back and forward re-apply the hash.
 * Without JavaScript the same links are plain anchors and scroll natively.
 */
export function HashNav() {
  useEffect(() => {
    // Legacy query hints from the old /trial and /diet pages.
    const url = new URL(window.location.href);
    const initial = parseHash(url.hash);
    const legacy = LEGACY_HINTS[initial.id];
    if (legacy) {
      let moved = false;
      for (const key of legacy) {
        for (const value of url.searchParams.getAll(key)) {
          initial.params.append(key, value);
          moved = true;
        }
        url.searchParams.delete(key);
      }
      if (moved) {
        const query = initial.params.toString();
        history.replaceState(null, "", `${url.pathname}${url.search}#${initial.id}${query ? `?${query}` : ""}`);
      }
    }

    if (window.location.hash.length > 1) {
      const target = announce(window.location.hash);
      whenPresent(target.id, (el) => {
        if (el instanceof HTMLDialogElement) return;
        // Render the sections above first (content-visibility), so the jump lands
        // where it should and nothing above shifts later.
        renderSectionsUpTo(el);
        el.scrollIntoView({ block: "start" });
        // Once more on the next frame if a section did not land flush (late layout).
        requestAnimationFrame(() => {
          if (el.matches("[data-section]") && Math.abs(el.getBoundingClientRect().top) > 2) el.scrollIntoView({ block: "start" });
        });
        focusTarget(el);
      });
    }

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      const href = link.getAttribute("href") ?? "";
      if (!href.startsWith("#") || href === "#" || href === "#main" || link.hasAttribute("data-close")) return;
      const hash = link.dataset.hash ?? href;
      const { id } = parseHash(hash);
      const el = document.getElementById(id);
      if (!el) return;
      event.preventDefault();
      if (window.location.hash !== hash) {
        rememberHash(window.location.hash);
        history.pushState(null, "", hash);
      }
      announce(hash);
      if (!(el instanceof HTMLDialogElement)) {
        scrollToElement(el);
        focusTarget(el);
      }
    };

    const onPop = () => {
      rememberHash("");
      const target = announce(window.location.hash);
      const el = target.id ? document.getElementById(target.id) : null;
      if (el && !(el instanceof HTMLDialogElement)) scrollToElement(el);
    };

    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  return null;
}
