import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { getHoursSummary, gym } from "@/lib/gym";
import { photos, type Photo } from "@/lib/photos";

/** Generic, true for any first visit: no names, numbers or promises. */
const FIRST_VISIT = [
  { title: "We call you first", text: "After you send the trial form, we call to agree a day and a time that suit you." },
  { title: "A look around", text: "We show you the gym floor, the cardio area and where everything is kept." },
  { title: "Your goal and your health", text: "Tell us what you want to work on, and about any injuries or health conditions." },
  { title: "Start with the basics", text: "The session starts at your level. Ask anything as you go." },
  { title: "No pressure to join", text: "Choose a plan later, if you want one. Nothing is paid on this website." },
];

function Frame({ photo, sizes, className }: { photo: Photo; sizes: string; className: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl ${className}`}>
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
 * #about: what this is, in plain words, from config only (no founding story,
 * names, years, members or results), and what to expect at a first visit.
 * Layout: asymmetric overlapping photos on a saffron block beside the copy.
 * The photos are illustrative stock, never captioned as the gym.
 */
export function AboutSection() {
  const hours = getHoursSummary()
    .map((row) => `${row.days}, ${row.time}`)
    .join("; ");

  return (
    <Section variant="surface" id="about" labelledBy="about-heading">
      <Container>
        <div className="grid-12 gap-y-14">
          <div className="col-span-12 lg:col-span-6">
            <SectionIntro id="about-heading" label="About" lines={["Train with us", "in Surat"]} />
            <div className="mt-8 max-w-[60ch] space-y-4 text-lg text-fg-muted">
              <p className="text-fg">
                {gym.name} is a strength and conditioning gym in {gym.location.text}, for people starting out and for people who
                already train.
              </p>
              <p>This page shows the programmes, the plans and how the free trial works. Send the form and we call you.</p>
              <p>Open {hours}.</p>
              {gym.demoNotice ? <p>{gym.demoNotice}</p> : null}
            </div>

            <h3 className="display mt-12 text-3xl leading-none md:text-4xl">What to expect at your first visit</h3>
            <ol className="mt-6 border-t border-rule">
              {FIRST_VISIT.map((item, index) => (
                <li key={item.title} className="grid grid-cols-[3rem_1fr] gap-3 border-b border-rule py-5">
                  <span aria-hidden="true" className="display tnum numeral-gradient text-3xl leading-none">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h4 className="font-semibold text-fg">{item.title}</h4>
                    <p className="mt-1 text-fg-muted">{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Asymmetric, overlapping frames on a saffron block. */}
          <Reveal className="relative col-span-12 min-h-[28rem] sm:min-h-[36rem] lg:col-span-5 lg:col-start-8 lg:self-center">
            <div aria-hidden="true" className="wash-saffron absolute bottom-[6%] left-[6%] h-[46%] w-[60%] rounded-2xl" />
            {/* In flow (not absolute): the box is always at least as tall as this photo. */}
            <Frame photo={photos.trial} sizes="(min-width: 1024px) 30vw, 75vw" className="relative ml-auto aspect-[4/5] w-[76%]" />
            <Frame
              photo={photos.programmes["group-classes"] ?? photos.rack}
              sizes="(min-width: 1024px) 20vw, 50vw"
              className="absolute bottom-0 left-0 aspect-[4/3] w-[58%] border-4 border-surface-dark-alt"
            />
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
