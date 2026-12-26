import Image from "next/image";
import { MaskHeadline } from "@/components/motion/MaskHeadline";
import { HeroRise } from "@/components/motion/HeroRise";
import { TabVisibility } from "@/components/motion/TabVisibility";
import { Blobs } from "@/components/onepage/Blobs";
import { Parallax } from "@/components/onepage/Parallax";
import { PlayTour } from "@/components/onepage/PlayTour";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { gym } from "@/lib/gym";
import { photos } from "@/lib/photos";
import { trialUrl } from "@/lib/trial";
import { HeroStatus } from "./HeroStatus";

/**
 * Hero, a composed scene: dark photo with gentle parallax under a deep green
 * wash, a 12 degree saffron gradient slab on the right (the page's
 * hand-measured detail), drifting light behind the glass "today at the gym"
 * panel (hours and open state in Asia/Kolkata, filled in after mount), the
 * headline on the left. The only h1 on the site.
 */
export function Hero() {
  const photo = photos.hero;

  return (
    <section
      id="hero"
      data-section=""
      data-surface="dark"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-surface-dark text-on-dark"
    >
      <TabVisibility />
      <Parallax className="-z-30" range={5}>
        <div className="hero-zoom size-full">
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            placeholder="blur"
            blurDataURL={photo.blurDataURL}
            sizes="100vw"
            preload
            loading="eager"
            fetchPriority="high"
            className="size-full object-cover"
            style={{ objectPosition: photo.position }}
          />
        </div>
      </Parallax>
      <div aria-hidden="true" className="hero-scrim absolute inset-0 -z-20" />
      <div aria-hidden="true" className="hero-slab wash-saffron absolute -z-20 hidden lg:block" />
      <Blobs className="-z-10" />

      <Container className="flex flex-1 flex-col justify-end pt-[calc(var(--header-h)+40px)] pb-[calc(var(--dock-h)+40px)] lg:pb-16">
        <div className="grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-8">
            <p className="text-meta flex items-center gap-3 font-semibold text-fg uppercase">
              <span aria-hidden="true" className="inline-block h-px w-10 bg-accent" />
              Strength and conditioning, {gym.location.text}
            </p>
            <MaskHeadline
              as="h1"
              id="hero-heading"
              lines={["Train hard.", "Train smart.", "Surat."]}
              lastLineClassName="numeral-gradient"
              className="display mt-5 text-[clamp(3.6rem,10vw,10.5rem)] leading-[0.86]"
              delay={0.1}
              onFirstPaint
            />
            <HeroRise className="mt-7 flex flex-col gap-6 md:mt-10" delay={0.4}>
              <p className="text-lead max-w-[36ch]">
                Strength training, cardio, classes and a beginner programme. Come in for a free trial session.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button href={trialUrl()} className="rounded-full">
                  Book a free trial
                </Button>
                <Button href="#plans" variant="outline" arrow={false} className="rounded-full bg-surface-dark/75">
                  View plans
                </Button>
                <PlayTour />
              </div>
            </HeroRise>
          </div>

          <HeroRise className="col-span-12 md:col-span-7 lg:col-span-4" delay={0.55}>
            <HeroStatus />
          </HeroRise>
        </div>
      </Container>
    </section>
  );
}
