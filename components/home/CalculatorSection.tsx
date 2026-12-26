import Image from "next/image";
import { Parallax } from "@/components/onepage/Parallax";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { gym } from "@/lib/gym";
import { photos } from "@/lib/photos";
import { trialUrl } from "@/lib/trial";
import { Calculator } from "./Calculator";

/**
 * #calculator as a split screen: the photo half (parallax, deep green scrim)
 * carries the heading; the other half is a white panel with the calculator,
 * the health note and a trial button. Runs in the browser only and stores nothing.
 */
export function CalculatorSection() {
  const photo = photos.imageBreak;

  return (
    <Section variant="dark" id="calculator" labelledBy="numbers-heading" className="py-0">
      <div className="grid flex-1 grid-cols-[minmax(0,1fr)] lg:min-h-svh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="relative isolate flex min-h-[46svh] flex-col justify-end overflow-hidden px-(--side) pt-[calc(var(--nav-h)+40px)] pb-10 lg:min-h-full lg:justify-center lg:pr-[clamp(32px,4vw,72px)] lg:pl-[max(var(--side),calc((100vw-1480px)/2))]">
          <Parallax className="-z-20">
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              placeholder="blur"
              blurDataURL={photo.blurDataURL}
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="size-full object-cover"
              style={{ objectPosition: photo.position }}
            />
          </Parallax>
          <div aria-hidden="true" className="break-scrim absolute inset-0 -z-10" />
          <SectionIntro id="numbers-heading" label="Calculator" lines={["Know your", "numbers"]}>
            <p>Two quick estimates to start a conversation about training: body mass index and the calories your body uses in a day.</p>
          </SectionIntro>
        </div>

        <div data-surface="light" className="relative bg-panel-light px-(--side) py-10 text-ink lg:self-stretch lg:py-[max(var(--rhythm),calc(var(--nav-h)+40px))] lg:pr-[max(var(--side),calc((100vw-1480px)/2))] lg:pl-[clamp(32px,4vw,72px)]">
          <span aria-hidden="true" className="wash-saffron absolute inset-x-0 top-0 h-2" />
          <Calculator />
          <p className="mt-6 border-l-4 border-ink pl-4 text-sm text-muted-on-light">{gym.healthNote}</p>
          <Button href={trialUrl()} variant="dark" className="mt-8 rounded-full">
            Book a free trial
          </Button>
        </div>
      </div>
    </Section>
  );
}
