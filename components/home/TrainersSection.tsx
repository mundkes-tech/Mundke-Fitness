import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { getTrainers } from "@/lib/data";

/** Real trainer records only. Hidden (with its nav link) while there are none. */
export async function TrainersSection() {
  const trainers = await getTrainers();
  if (trainers.length === 0) return null;

  return (
    <Section variant="dark" id="trainers" labelledBy="trainers-heading">
      <Container>
        <SectionIntro id="trainers-heading" label="Trainers" lines={["The people", "on the floor"]} />
        <ul className="mt-12 border-t border-rule">
          {trainers.map((trainer) => (
            <li key={trainer.id} className="grid grid-cols-[4.5rem_1fr] gap-x-6 border-b border-rule py-6 md:grid-cols-12 md:gap-x-(--gutter)">
              <span aria-hidden="true" className="display flex size-18 items-center justify-center bg-panel text-3xl md:col-span-1">
                {trainer.initials}
              </span>
              <div className="md:col-span-4">
                <h3 className="display text-3xl">{trainer.name}</h3>
                <p className="text-fg-muted">{trainer.role}</p>
              </div>
              {trainer.bio ? <p className="col-span-2 mt-3 text-fg-muted md:col-span-6 md:col-start-7 md:mt-0">{trainer.bio}</p> : null}
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
