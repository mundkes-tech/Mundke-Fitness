"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Button } from "@/components/ui/Button";
import { Wordmark } from "@/components/ui/Wordmark";
import { cn } from "@/lib/cn";
import { gym } from "@/lib/gym";

/**
 * Slim fixed top bar: wordmark left, "Book a free trial" right, nothing else.
 * Over the hero it is transparent, with the announcement bar above it; once
 * the hero has scrolled away it becomes a glass pill and the announcement bar
 * slides up out of view. Both moves are transforms and opacity only (no
 * layout change, CLS 0). A thin saffron line along the very top shows how far
 * down the page the visitor is. Hidden in reel mode (?reel=1).
 */
export function TopBar() {
  const [pastTop, setPastTop] = useState(false);
  const [pill, setPill] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 260, damping: 40, mass: 0.4 });

  useEffect(() => {
    const sentinel = document.getElementById("nav-sentinel");
    const hero = document.getElementById("hero");
    const observers: IntersectionObserver[] = [];
    if (sentinel) {
      const io = new IntersectionObserver(([entry]) => setPastTop(!entry.isIntersecting));
      io.observe(sentinel);
      observers.push(io);
    }
    let frame = 0;
    const checkPill = () => {
      frame = 0;
      // The pill shows once the hero's bottom edge is in the top 15% of the
      // screen. A scroll check (not an IntersectionObserver): a jump that lands
      // exactly on the hero's edge never fires an observer callback.
      if (hero) setPill(hero.getBoundingClientRect().bottom <= window.innerHeight * 0.15);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(checkPill);
    };
    checkPill();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      observers.forEach((io) => io.disconnect());
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header className="reel-hide fixed inset-x-0 top-0 z-50">
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-10 h-[3px] origin-left bg-accent"
        style={{ scaleX: progress }}
      />
      <div
        className={cn(
          "transition-transform duration-300 ease-snap",
          pastTop ? "-translate-y-(--bar-h)" : "translate-y-0",
        )}
      >
        <div className="relative h-(--bar-h)" inert={pastTop}>
          <AnnouncementBar />
        </div>
        <div className="container-site">
          <div className="relative -mx-3 flex h-(--nav-h) items-center justify-between gap-4 px-3 md:-mx-4 md:px-4">
            <div
              aria-hidden="true"
              className={cn(
                "glass-strong absolute inset-x-0 inset-y-2 rounded-full transition-opacity duration-300",
                pill ? "opacity-100" : "opacity-0",
              )}
            />
            <a
              href="#hero"
              className="relative -mx-1 inline-flex min-h-11 items-center px-1 text-[1.6rem] lg:text-[1.85rem]"
              aria-label={`${gym.name}, back to the top`}
            >
              <Wordmark />
            </a>
            <Button href="#trial" arrow={false} className="relative min-h-11 rounded-full px-5 text-base">
              <span className="sm:hidden">Free trial</span>
              <span className="hidden sm:inline">Book a free trial</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
