import { getLenis } from "@/lib/scroll-lock";

/**
 * Off-screen sections skip rendering (content-visibility: auto, globals.css)
 * and hold an estimated height until they have rendered once. Before a jump,
 * every section from the top down to the target is rendered for good
 * (data-cv-shown), so the target's position is real, nothing grows on the
 * way, and nothing above it shifts later when scrolling back up (Safari has
 * no scroll anchoring to hide such a shift).
 */
export function renderSectionsUpTo(el: HTMLElement): void {
  const target = el.closest("main > .section") ?? el;
  for (const section of document.querySelectorAll<HTMLElement>("main > .section")) {
    section.setAttribute("data-cv-shown", "");
    if (section === target) break;
  }
}

/**
 * Scrolls to the top of an element. Sections clear the fixed top bar with
 * their own top padding, so a section lands flush with the top of the screen
 * (a clean frame for screen recordings). Lenis when it runs, otherwise native;
 * instant when the visitor prefers reduced motion. After landing, the position
 * is checked once more and corrected if the layout moved during the scroll.
 */
export function scrollToElement(el: HTMLElement, { duration }: { duration?: number } = {}): void {
  renderSectionsUpTo(el);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSection = el.matches("[data-section]");
  const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 0;
  const offset = isSection ? 0 : -(header + 16);
  const lenis = getLenis();

  // Distance between where the element is and where it should be.
  const miss = () => el.getBoundingClientRect().top + offset;
  const settle = (tries: number) => {
    const delta = miss();
    if (Math.abs(delta) <= 2 || tries === 0) return;
    if (lenis) lenis.scrollTo(window.scrollY + delta, { immediate: true, force: true });
    else window.scrollTo({ top: window.scrollY + delta, behavior: "auto" });
    requestAnimationFrame(() => settle(tries - 1));
  };

  // A number, not the element: Lenis would add the page's scroll-padding itself.
  const top = el.getBoundingClientRect().top + window.scrollY + offset;
  if (lenis && !reduced) {
    lenis.scrollTo(top, { duration: duration ?? 1.1, onComplete: () => settle(2) });
    return;
  }
  window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  if (reduced) {
    requestAnimationFrame(() => settle(2));
    return;
  }
  // Native smooth scroll: check once it has ended (timer for browsers without scrollend).
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    window.removeEventListener("scrollend", finish);
    settle(2);
  };
  window.addEventListener("scrollend", finish, { once: true });
  window.setTimeout(finish, 1500);
}
