"use client";

import { MessageCircle } from "lucide-react";
import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { gym } from "@/lib/gym";
import { photos, type Photo } from "@/lib/photos";
import { offerHref, REFERRAL_OFFER_ID } from "@/lib/offers";
import { siteUrl } from "@/lib/site";

import { useActiveOffers } from "@/lib/use-offers";

const steps = [
  { title: "Tell a friend", text: "Share the site with someone who wants to start training." },
  { title: "They book a trial", text: "Your friend books a free trial and mentions your name." },
  { title: "They join", text: "When a friend you referred joins, you get a reward. Reward set by the gym." },
];

function Frame({ photo, className, sizes }: { photo: Photo; className: string; sizes: string }) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        placeholder="blur"
        blurDataURL={photo.blurDataURL}
        sizes={sizes}
        className="size-full object-cover"
        style={{ objectPosition: photo.position }}
      />
    </div>
  );
}

/**
 * Asymmetric two columns: overlapping photos on the left, the offer and three
 * steps on the right. Shown only while the "refer-a-friend" offer in
 * lib/gym.ts is active.
 */
export function ReferSection() {
  const offer = useActiveOffers().find((item) => item.id === REFERRAL_OFFER_ID);
  if (!offer) return null;

  const shareText = `${gym.name}, ${gym.location.text}. Book a free trial: ${new URL("/#trial", siteUrl).toString()}`;

  return (
    <Section variant="surface" id="refer" labelledBy="refer-heading">
      <Container>
        <div className="grid-12 gap-y-12">
          <div className="relative col-span-12 min-h-[22rem] sm:min-h-[30rem] lg:col-span-5 lg:row-span-2 lg:min-h-[36rem]">
            {/* Saffron block behind the two photos, offset to the lower left. */}
            <span aria-hidden="true" className="absolute bottom-[8%] left-[8%] h-[46%] w-[58%] bg-accent" />
            <Frame
              photo={photos.programmes["group-classes"]}
              sizes="(min-width: 1024px) 28vw, 70vw"
              className="absolute top-0 left-0 aspect-[4/5] w-[68%] lg:w-[72%]"
            />
            <Frame
              photo={photos.programmes["beginner-programme"]}
              sizes="(min-width: 1024px) 20vw, 50vw"
              className="absolute right-0 bottom-0 aspect-square w-[50%] border-8 border-surface-dark-alt"
            />
          </div>
          <SectionIntro
            id="refer-heading"
            label="Refer a friend"
            lines={["Bring a", "friend along"]}
            tag={offer.isSample ? "Sample offer" : undefined}
            className="col-span-12 lg:col-span-6 lg:col-start-7"
          >
            <p>Training is easier with someone you know. Send a friend our way and the gym says thank you.</p>
            <p className="mt-3 font-semibold text-fg">Reward set by the gym. We explain it when we call.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={offerHref(offer)}>Book a free trial</Button>
              <Button
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                external
                variant="outline"
                arrow={false}
                icon={<MessageCircle className="size-5" strokeWidth={2.25} />}
              >
                Share on WhatsApp
              </Button>
            </div>
          </SectionIntro>

          <ol className="col-span-12 border-t border-rule lg:col-span-6 lg:col-start-7">
            {steps.map((step, index) => (
              <li key={step.title} className="border-b border-rule">
                <Reveal delay={index * 0.06} className="grid grid-cols-[4.5rem_1fr] gap-x-4 py-6 md:grid-cols-[6rem_1fr]">
                  <span aria-hidden="true" className="display text-outline text-6xl leading-none md:text-7xl">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="display text-2xl md:text-3xl">{step.title}</h3>
                    <p className="mt-1 text-fg-muted">{step.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
