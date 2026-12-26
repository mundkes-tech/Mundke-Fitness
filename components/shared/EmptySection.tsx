import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { DataUnavailable } from "./DataUnavailable";

type EmptySectionProps = {
  id: string;
  label: string;
  lines: string[];
  variant?: "dark" | "surface" | "light";
};

/** A data section whose data is missing: its heading and the quiet "not available" message. */
export function EmptySection({ id, label, lines, variant = "dark" }: EmptySectionProps) {
  return (
    <Section variant={variant} id={id} labelledBy={`${id}-heading`} empty>
      <Container>
        <SectionIntro id={`${id}-heading`} label={label} lines={lines} />
        <DataUnavailable className="mt-12 max-w-[56ch] border-l-4 border-accent pl-6" />
      </Container>
    </Section>
  );
}
