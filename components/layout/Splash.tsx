"use client";

import { useEffect, useRef } from "react";
import { gym } from "@/lib/gym";

/**
 * Brief intro overlay, shown only when the inline splash script added html.show-splash.
 * CSS runs the timing; this only lets a click or key press finish it early and
 * removes the classes when it has gone. It never locks scrolling.
 */
export function Splash() {
  const overlay = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const element = overlay.current;
    if (!element || !root.classList.contains("show-splash")) return;

    let fallback = 0;
    const cleanup = () => {
      window.clearTimeout(fallback);
      root.classList.remove("show-splash", "splash-done");
      window.removeEventListener("keydown", finish);
      window.removeEventListener("pointerdown", finish);
      element.removeEventListener("animationend", onEnd);
    };
    const showing = () => element.getAnimations().some((animation) => animation.playState === "running");
    // A key or click finishes it early. Once it has gone, only tidy up: adding
    // splash-done then would restart the exit animation and bring it back.
    function finish() {
      if (showing()) root.classList.add("splash-done");
      else cleanup();
    }
    function onEnd(event: AnimationEvent) {
      if (event.target === element) cleanup();
    }

    // The CSS may already have finished before hydration: tidy up right away.
    if (!showing()) {
      cleanup();
      return;
    }

    window.addEventListener("keydown", finish);
    window.addEventListener("pointerdown", finish);
    element.addEventListener("animationend", onEnd);
    // Never rely on animationend alone (it can be missed): the splash lasts about 1.55s.
    fallback = window.setTimeout(cleanup, 2200);
    return cleanup;
  }, []);

  return (
    <div ref={overlay} aria-hidden="true" className="splash">
      <div className="container-site pb-[clamp(32px,6vw,80px)]">
        <p className="text-meta mb-4 overflow-hidden text-muted-on-dark uppercase">
          <span className="splash-rise">{gym.location.text}</span>
        </p>
        <p className="display text-mega overflow-hidden">
          <span className="splash-rise" style={{ animationDelay: "80ms" }}>
            {gym.name}
          </span>
        </p>
        <div className="mt-6 h-1 bg-panel-dark">
          <div className="splash-bar h-full bg-accent" />
        </div>
      </div>
    </div>
  );
}
