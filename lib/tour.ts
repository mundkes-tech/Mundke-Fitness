"use client";

import { useSyncExternalStore } from "react";
import { getLenis } from "@/lib/scroll-lock";
import { quietHashSync } from "@/lib/use-active-section";

/**
 * "Play tour": scrolls through every section on the page in order, pausing
 * about two seconds at each (sections taller than the screen are scrolled
 * through to their end, so the programme rail plays). Any wheel, touch, key
 * or click stops it at once. Never runs with reduced motion (the buttons are
 * hidden then, and start() refuses).
 */

const PAUSE_MS = 2000;
let running = false;
let stoppedAt = 0;
let abort: (() => void) | null = null;
const listeners = new Set<() => void>();

function set(value: boolean) {
  running = value;
  listeners.forEach((listener) => listener());
}

function scrollTo(top: number, seconds: number, signal: { stopped: boolean }): Promise<void> {
  return new Promise((resolve) => {
    const lenis = getLenis();
    quietHashSync(seconds * 1000 + PAUSE_MS);
    if (lenis) {
      lenis.scrollTo(top, { duration: seconds, force: true, onComplete: () => resolve() });
    } else {
      window.scrollTo({ top, behavior: "smooth" });
      setTimeout(resolve, seconds * 1000);
    }
    const check = setInterval(() => {
      if (signal.stopped) {
        clearInterval(check);
        resolve();
      }
    }, 100);
    setTimeout(() => clearInterval(check), seconds * 1000 + 200);
  });
}

const wait = (ms: number, signal: { stopped: boolean }) =>
  new Promise<void>((resolve) => {
    const started = Date.now();
    const tick = setInterval(() => {
      if (signal.stopped || Date.now() - started >= ms) {
        clearInterval(tick);
        resolve();
      }
    }, 50);
  });

export function stopTour() {
  abort?.();
}

export async function startTour() {
  // The press that stopped a tour must not start a new one when its click lands.
  if (Date.now() - stoppedAt < 600) return;
  if (running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const signal = { stopped: false };
  const stopEvents = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  const stop = () => {
    stoppedAt = Date.now();
    signal.stopped = true;
    getLenis()?.stop();
    getLenis()?.start();
  };
  abort = stop;
  set(true);
  // Registered after this click has finished, so the click that started the tour does not stop it.
  await new Promise((resolve) => setTimeout(resolve, 0));
  stopEvents.forEach((type) => window.addEventListener(type, stop, { passive: true, capture: true }));

  try {
    const sections = [...document.querySelectorAll<HTMLElement>("[data-section]:not([data-section-empty])")];
    const vh = window.innerHeight;
    const startAt = window.scrollY + 4;
    for (const section of sections) {
      if (signal.stopped) break;
      const top = section.getBoundingClientRect().top + window.scrollY;
      const height = section.offsetHeight;
      if (top + height <= startAt + vh * 0.5) continue; // already past it
      await scrollTo(top, 1.4, signal);
      await wait(PAUSE_MS, signal);
      if (height > vh * 1.3 && !signal.stopped) {
        const end = top + height - vh;
        await scrollTo(end, Math.min(9, Math.max(2, (end - top) / 700)), signal);
        await wait(PAUSE_MS / 2, signal);
      }
    }
  } finally {
    stopEvents.forEach((type) => window.removeEventListener(type, stop, { capture: true }));
    abort = null;
    set(false);
  }
}

export function useTourRunning(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => running,
    () => false,
  );
}
