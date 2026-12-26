import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { DrawLine } from "@/components/onepage/DrawLine";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { photos } from "@/lib/photos";
import { trialUrl } from "@/lib/trial";

/** The four steps from first message to membership. */
export const TRIAL_STEPS = [
  { title: "Send your details", text: "Fill in the short trial form: your name, phone number and what you want to work on." },
  { title: "We call you", text: "We answer your questions and agree a time. Trial details are shared when we call." },
  { title: "Visit for a trial session", text: "Come in, see the gym floor and train a session with us." },
  { title: "Choose a plan", text: "If it suits you, pick the plan that fits your week." },
];

type TrialStepsProps = {
  id?: string;
  label?: string;
  lines?: string[];
  intro?: string;
};

/**
 * #how-trial-works: a numbered vertical timeline on warm white, its line
 * drawn as you scroll. Desktop: intro and a photo stick on the left while the
 * steps run down the right.
 */
export function TrialSteps({
  id = "how-trial-works",
  label = "Free trial",
  lines = ["How the", "trial works"],
  intro = "Four steps from first message to first session. No payment on this website.",
}: TrialStepsProps) {
  const photo = photos.trial;
  const headingId = `${id}-heading`;

  return (
    <Section variant="light" id={id} labelledBy={headingId} className="wash-light">
      <Container>
        <div className="grid-12 gap-y-14">
          <div className="col-span-12 lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+40px)]">
              <SectionIntro id={headingId} label={label} lines={lines}>
                <p>{intro}</p>
              </SectionIntro>
              {/* Saffron block offset behind the photo (lower left), desktop only. */}
              <div className="relative mt-10 hidden lg:block">
                <span aria-hidden="true" className="wash-saffron absolute -bottom-8 -left-8 h-[85%] w-[70%] rounded-2xl" />
              <div className="relative aspect-[3/2] overflow-hidden rounded-2xl">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  placeholder="blur"
                  blurDataURL={photo.blurDataURL}
                  sizes="(min-width: 1024px) 36vw, 1px"
                  className="size-full object-cover"
                  style={{ objectPosition: photo.position }}
                />
              </div>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <DrawLine>
            <ol className="relative">
              {TRIAL_STEPS.map((step, index) => (
                <li key={step.title} className="relative pb-14 pl-8 last:pb-0 md:pl-12">
                  <span aria-hidden="true" className="absolute top-3 -left-[7px] size-4 rounded-full bg-accent outline-2 outline-ink" />
                  <Reveal delay={index * 0.06}>
                    <span aria-hidden="true" className="display text-outline tnum block text-[clamp(4.5rem,8vw,7.5rem)] leading-[0.8]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="display mt-4 text-[clamp(2rem,3vw,2.75rem)] leading-[0.95]">{step.title}</h3>
                    <p className="mt-3 max-w-[44ch] text-lg text-muted-on-light">{step.text}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
            </DrawLine>
            <Button href={trialUrl()} variant="dark" className="mt-14 rounded-full">
              Book a free trial
            </Button>
          </div>
        </div>
      </Container>
    </Section>
  );
}
