import { ContactAnswer, FaqList, type FaqItem } from "@/components/shared/FaqList";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { DIET_SAFETY, PORTION_NOTE } from "@/lib/diet";
import { gym } from "@/lib/gym";
import { inPageLink } from "@/lib/hash";
import { trialUrl } from "@/lib/trial";

const linkClass = "inline-flex min-h-11 items-center font-semibold text-fg underline underline-offset-4";

/* Answers say only what is true for this site: no invented policies. Terms come from lib/gym.ts or "when we call". */
const questions: FaqItem[] = [
  {
    question: "How does the free trial work?",
    answer: (
      <p>
        Send the{" "}
        <a {...inPageLink(trialUrl())} className={linkClass}>
          trial form
        </a>
        . We call you to agree a time, and the trial details are shared when we call.
      </p>
    ),
  },
  {
    question: "I have never trained. Is that fine?",
    answer: (
      <p>
        Yes. Beginners are welcome: the beginner programme covers the equipment, the main movements and how to plan a training week.
      </p>
    ),
  },
  {
    question: "How do I choose a plan?",
    answer: (
      <p>
        Match it to how often you plan to train. Not sure? Try the{" "}
        <a href="#find-my-plan" className={linkClass}>
          plan finder
        </a>
        , or ask us when we call.
      </p>
    ),
  },
  {
    question: "How do I pay, pause or cancel?",
    answer: <p>There are no payments on this website. {gym.membershipTerms || "Details are shared when we call."}</p>,
  },
  {
    question: "Do I need to see a doctor first?",
    answer: (
      <p>
        If you have a health condition or an injury, are pregnant, or have not exercised for a long time, check with a doctor before you
        start. {gym.healthNote}
      </p>
    ),
  },
  {
    question: "Are the meal ideas made for me?",
    answer: (
      <p>
        No. They are sample meal ideas and general information, not medical advice or a personal plan. {DIET_SAFETY} {PORTION_NOTE}
      </p>
    ),
  },
  {
    question: "How do I contact you?",
    answer: <ContactAnswer />,
  },
];

/** #faq: a typographic accordion (native <details>, works without JavaScript), heading sticky on the left. */
export function FaqSection() {
  return (
    <Section variant="light" id="faq" labelledBy="faq-heading">
      <Container>
        <div className="grid-12 gap-y-10">
          <div className="col-span-12 lg:col-span-4">
            <SectionIntro id="faq-heading" label="Questions" lines={["Before", "you visit"]} className="lg:sticky lg:top-[calc(var(--nav-h)+40px)]">
              <p>Short answers to the questions people ask first. Anything else, call or message us.</p>
            </SectionIntro>
          </div>
          <div className="col-span-12 lg:col-span-8 lg:col-start-5">
            <FaqList items={questions} size="large" />
          </div>
        </div>
      </Container>
    </Section>
  );
}
