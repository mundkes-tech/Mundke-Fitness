"use client";

import { motion, useMotionValue, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { inPageLink } from "@/lib/hash";
import type { Photo } from "@/lib/photos";
import { programmePanelId } from "@/lib/sections";
import { trialUrl } from "@/lib/trial";

export type RailItem = { slug: string; name: string; summary: string; photo: Photo | null };

/** Pinned only on large screens with motion allowed (and JavaScript running: html.js, see globals.css). */
const PIN_QUERY = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)";

/**
 * Programmes as ONE continuous track: the intro panel, every programme card,
 * then an end panel with the trial call to action. Panels have fixed widths
 * and one gap, so the track never shows holes.
 *
 * Pinned (desktop, motion allowed): the outer box is as tall as the track is
 * long: height = track scrollWidth - visible width + 100svh, MEASURED with a
 * ResizeObserver (also after fonts load, on resize and orientation change).
 * CSS sets the same value from the panel widths for the first paint, so
 * nothing shifts. A sticky 100svh frame holds the track, which moves with
 * transform only, from 0 to -(scrollWidth - visible width): the intro starts
 * at the left page gutter and the end panel stops at the right gutter, which
 * also keeps it clear of the dot rail. The frame clips with `overflow: clip`
 * (focus can never scroll it); cards never clip their own text.
 *
 * Native (phones, tablets, reduced motion, no JavaScript): the same panels in
 * a horizontal swipe rail (overflow-x auto, scroll padding, soft snap), the
 * next card peeking at the right edge. Nothing pinned or hijacked.
 *
 * A thin progress line under the track follows either mode (scaleX only).
 * Keyboard: focusing a link in a panel that is partly out of view scrolls the
 * page to the point where the whole panel shows.
 */
export function ProgrammeRail({ items, intro }: { items: RailItem[]; intro: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const distance = useMotionValue(0);
  const pinned = useMotionValue(0);
  const nativeProgress = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] });
  // Read every motion value on each run: useTransform subscribes only to the values it reads.
  const x = useTransform(() => {
    const p = Math.min(1, Math.max(0, scrollYProgress.get()));
    return -p * distance.get() * pinned.get();
  });
  const progress = useTransform(() => {
    const p = Math.min(1, Math.max(0, scrollYProgress.get()));
    const n = nativeProgress.get();
    return pinned.get() ? p : n;
  });

  useEffect(() => {
    const query = window.matchMedia(PIN_QUERY);
    const box = outer.current;
    const frame = view.current;
    const strip = track.current;
    if (!box || !frame || !strip) return;

    const updateNative = () => {
      const max = strip.scrollWidth - strip.clientWidth;
      nativeProgress.set(max > 0 ? strip.scrollLeft / max : 0);
    };
    const measure = () => {
      const pin = query.matches;
      pinned.set(pin ? 1 : 0);
      if (!pin) {
        box.style.removeProperty("height");
        distance.set(0);
        updateNative();
        return;
      }
      strip.scrollLeft = 0;
      // Pinned, the track is a plain flex row (no scrolling of its own). Its scrollWidth then
      // leaves out the end padding, so add it: the end panel stops at the right gutter.
      const endPadding = parseFloat(getComputedStyle(strip).paddingRight) || 0;
      const last = strip.lastElementChild as HTMLElement | null;
      const full = last ? last.offsetLeft + last.offsetWidth + endPadding : strip.scrollWidth;
      const length = Math.max(0, Math.ceil(full - frame.clientWidth));
      distance.set(length);
      box.style.height = `calc(100svh + ${length}px)`;
    };

    const ro = new ResizeObserver(measure);
    const observeAll = () => {
      ro.observe(strip);
      ro.observe(frame);
      // Panels can change size without changing the track box (fonts, wrapping).
      for (const child of Array.from(strip.children)) ro.observe(child);
    };
    observeAll();
    measure();
    const mo = new MutationObserver(() => {
      observeAll();
      measure();
    });
    mo.observe(strip, { childList: true });
    let alive = true;
    document.fonts?.ready.then(() => alive && measure());
    query.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    strip.addEventListener("scroll", updateNative, { passive: true });
    return () => {
      alive = false;
      ro.disconnect();
      mo.disconnect();
      query.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
      strip.removeEventListener("scroll", updateNative);
    };
  }, [distance, pinned, nativeProgress]);

  const onFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    const box = outer.current;
    const frame = view.current;
    const strip = track.current;
    const panel = (event.target as HTMLElement).closest<HTMLElement>("[data-panel]");
    if (!box || !frame || !strip || !panel) return;
    const styles = getComputedStyle(strip);
    const startPad = parseFloat(styles.paddingLeft) || 0;
    const endPad = parseFloat(styles.paddingRight) || 0;

    if (!pinned.get()) {
      // Native rail: bring the whole card in, not just the focused link
      // (a half-visible link does not make the browser scroll).
      const shown = strip.scrollLeft;
      const left = panel.offsetLeft - startPad;
      const right = panel.offsetLeft + panel.offsetWidth + endPad - strip.clientWidth;
      if (left >= shown - 1 && right <= shown + 1) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      strip.scrollTo({ left: left < shown ? left : right, behavior: reduce ? "instant" : "smooth" });
      return;
    }

    const max = distance.get();
    if (max <= 0) return;
    strip.scrollLeft = 0;
    const shown = -x.get();
    const left = panel.offsetLeft - startPad;
    const right = panel.offsetLeft + panel.offsetWidth + endPad - frame.clientWidth;
    if (left >= shown - 1 && right <= shown + 1) return; // already fully in view
    const want = Math.min(max, Math.max(0, left < shown ? left : right));
    const range = box.offsetHeight - window.innerHeight;
    const top = box.getBoundingClientRect().top + window.scrollY + (want / max) * range;
    window.scrollTo({ top, behavior: "instant" });
  };

  return (
    <div ref={outer} className="programme-rail" style={{ "--count": items.length } as CSSProperties}>
      <div className="programme-rail-frame">
        <div ref={view} className="programme-rail-view">
          <motion.div ref={track} onFocus={onFocus} style={{ x }} className="programme-rail-track">
            <div data-panel="" className="programme-rail-intro">
              {intro}
            </div>
            {items.map((item, index) => (
              <article
                key={item.slug}
                data-panel=""
                data-card=""
                aria-labelledby={`card-${item.slug}`}
                className="programme-card group relative isolate flex flex-col justify-end rounded-2xl bg-surface-dark text-on-dark"
                data-surface="dark"
              >
                {/* Only the photo layer clips (rounded corners); the text never does. */}
                <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden rounded-2xl">
                  {item.photo ? (
                    <Image
                      src={item.photo.src}
                      alt=""
                      width={item.photo.width}
                      height={item.photo.height}
                      placeholder="blur"
                      blurDataURL={item.photo.blurDataURL}
                      sizes="(min-width: 1024px) 28vw, 82vw"
                      className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] ease-snap motion-safe:can-hover:group-hover:scale-[1.05]"
                      style={{ objectPosition: item.photo.position }}
                    />
                  ) : null}
                  <div className="card-scrim absolute inset-0" />
                </div>
                <span
                  aria-hidden="true"
                  className="wash-saffron display tnum absolute top-0 left-0 rounded-tl-2xl rounded-br-2xl px-4 pt-3 pb-2 text-4xl leading-none text-on-accent"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 p-5 pt-20 md:p-7 md:pt-24">
                  <h3 id={`card-${item.slug}`} className="display text-[clamp(2.25rem,3vw,3.25rem)] leading-[0.9] [overflow-wrap:anywhere]">
                    {item.name}
                  </h3>
                  <p className="mt-3 text-fg-muted [overflow-wrap:anywhere]">{item.summary}</p>
                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
                    <a
                      href={`#${programmePanelId(item.slug)}`}
                      className="inline-flex min-h-11 items-center gap-2 font-semibold tracking-wide uppercase underline-offset-4 hover:underline"
                    >
                      <Plus aria-hidden="true" className="size-4 text-accent" />
                      Details
                      <span className="sr-only">: {item.name}</span>
                    </a>
                    <a
                      {...inPageLink(trialUrl({ programme: item.slug }))}
                      className="inline-flex min-h-11 items-center gap-2 font-semibold tracking-wide uppercase underline-offset-4 hover:underline"
                    >
                      Free trial
                      <span className="sr-only">: {item.name}</span>
                      <ArrowUpRight aria-hidden="true" className="size-4 text-accent" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
            <div data-panel="" data-surface="accent" className="programme-rail-end wash-saffron flex flex-col justify-end rounded-2xl p-6 text-on-accent md:p-8">
              <p className="text-meta font-semibold uppercase">Not sure yet</p>
              <p className="display mt-4 text-[clamp(2.25rem,3vw,3.25rem)] leading-[0.9]">Try a session first</p>
              <p className="mt-3">The trial is free. Tell us what you want to train and we will set it up.</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Button href={trialUrl()} variant="dark" className="rounded-full">
                  Book a free trial
                </Button>
                <a href="#find-my-plan" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
                  Find my plan
                </a>
              </div>
            </div>
          </motion.div>
        </div>
        <div aria-hidden="true" className="programme-rail-progress">
          <motion.span style={{ scaleX: progress }} className="block h-full origin-left bg-accent-text-on-light" />
        </div>
      </div>
    </div>
  );
}
