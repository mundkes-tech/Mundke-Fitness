import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { photos } from "@/lib/photos";

/** Real photos of the gym only (photos.facilities). Hidden while there are none. */
export function FacilitiesStrip() {
  if (photos.facilities.length === 0) return null;

  return (
    <Section variant="dark" id="facilities" labelledBy="facilities-heading">
      <Container>
        <SectionIntro id="facilities-heading" label="The gym" lines={["Inside", "the gym"]} />
      </Container>
      <ul className="mt-12 flex snap-x snap-mandatory gap-(--gutter) overflow-x-auto px-(--side) pb-4">
        {photos.facilities.map((photo) => (
          <li key={photo.src} className="relative aspect-[4/5] w-[min(80vw,420px)] shrink-0 snap-start overflow-hidden">
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              placeholder="blur"
              blurDataURL={photo.blurDataURL}
              sizes="(min-width: 640px) 420px, 80vw"
              className="size-full object-cover"
              style={{ objectPosition: photo.position }}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
