import { BuildYourPlate } from "@/components/diet/BuildYourPlate";
import { DietExplorer } from "@/components/diet/DietExplorer";
import { FoodItem, FoodMarkLegend } from "@/components/diet/FoodMark";
import { DataUnavailable } from "@/components/shared/DataUnavailable";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { getDietPlans } from "@/lib/data";
import { DIET_LABEL, DIET_SAFETY, DIET_TYPE_LABELS, dietTrialUrl, HABITS, PROTEIN_FOODS, resolveSelection } from "@/lib/diet";
import { gym, whatsappHref } from "@/lib/gym";
import { inPageLink } from "@/lib/hash";
import { DIET_TYPES } from "@/lib/schemas";

/**
 * #diet: sample meal ideas, general information and never medical advice
 * (rules in lib/diet.ts and CLAUDE.md). On warm white:
 *  1. the sample-day explorer (sticky controls left, the chosen day in a glass
 *     panel on a green slab right), with the health note and safety sentence;
 *  2. build your plate (green block, interactive plate, no numbers);
 *  3. protein-rich Indian foods, names only, by food preference;
 *  4. four general habits;
 *  5. the owner-controlled diet guidance block (gym.diet.consultation).
 * Only the explorer reads the database; without diet plans it shows the
 * quiet message and the rest stays.
 */
export async function DietSection() {
  const plans = await getDietPlans();
  const { dietType, goal } = resolveSelection(plans, null, null);

  return (
    <Section variant="light" id="diet" labelledBy="diet-heading" className="wash-light justify-start">
      <Container>
        <div className="grid-12 mb-12 gap-y-6" data-print="hide">
          <SectionIntro id="diet-heading" label="Diet" lines={["Eat to match", "your training"]} tag={DIET_LABEL} className="col-span-12 lg:col-span-7">
            <p>Pick a food preference and a goal to see one sample day of Indian meals, from early morning to dinner.</p>
          </SectionIntro>
          <div className="col-span-12 self-end border-l-4 border-accent-green pl-4 lg:col-span-4 lg:col-start-9">
            <p className="font-semibold">{gym.healthNote}</p>
            <p className="mt-2">{DIET_SAFETY}</p>
          </div>
        </div>

        {plans.length > 0 && dietType && goal ? (
          <DietExplorer plans={plans} initialType={dietType} initialGoal={goal} />
        ) : (
          <DataUnavailable className="max-w-[56ch] border-l-4 border-accent-green pl-6" />
        )}

        <PlateBlock />
        <ProteinFoods />
        <Habits />
        {gym.diet.consultation.enabled ? <DietGuidance /> : null}
      </Container>
    </Section>
  );
}

function PlateBlock() {
  return (
    <div id="plate" data-surface="dark" className="wash-green mt-[var(--rhythm)] rounded-3xl px-5 py-10 text-on-dark sm:px-8 md:px-12 md:py-14">
      <SectionIntro as="h3" id="plate-heading" label="The plate" lines={["Build your", "plate"]} tag={DIET_LABEL} className="mb-10">
        <p>A simple way to fill a plate: about half vegetables, a quarter protein, a quarter whole grains. Shares, not amounts.</p>
      </SectionIntro>
      <BuildYourPlate />
    </div>
  );
}

function ProteinFoods() {
  return (
    <div className="mt-[var(--rhythm)]">
      <SectionIntro as="h3" id="protein-heading" label="Protein-rich foods" lines={["Protein,", "the Indian way"]}>
        <p>Everyday foods that bring protein to a meal, by food preference. Names only: amounts vary per person.</p>
      </SectionIntro>
      <div className="mt-8">
        <FoodMarkLegend showNonVeg />
      </div>
      <div className="mt-10 grid border-t-2 border-ink sm:grid-cols-2 xl:grid-cols-4">
        {DIET_TYPES.map((type) => (
          <div key={type} className="border-b border-line-light py-8 sm:pr-8 xl:border-b-0 xl:border-l xl:px-6 xl:first:border-l-0 xl:first:pl-0">
            <h4 className="display text-4xl leading-none">{DIET_TYPE_LABELS[type]}</h4>
            <ul className="mt-6 space-y-3 text-lg">
              {PROTEIN_FOODS[type].map((food) => (
                <li key={food}>
                  <FoodItem item={food} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function Habits() {
  return (
    <div className="mt-[var(--rhythm)]">
      <SectionIntro as="h3" id="habits-heading" label="Habits" lines={["Four habits", "that help"]} />
      <ol className="mt-12 grid border-t-2 border-ink md:grid-cols-2">
        {HABITS.map((habit, index) => (
          <li key={habit.title} className="grid grid-cols-[4rem_1fr] gap-4 border-b border-line-light py-8 md:odd:pr-10 md:even:border-l md:even:pl-10">
            <span aria-hidden="true" className="display tnum numeral-gradient-green text-6xl leading-none">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h4 className="display text-3xl leading-none md:text-4xl">{habit.title}</h4>
              <p className="mt-3 max-w-[44ch] text-muted-on-light">{habit.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Shown only while gym.diet.consultation.enabled. Never claims a dietitian works at the gym. */
function DietGuidance() {
  const { consultation } = gym.diet;
  const whatsapp = gym.contact.whatsapp
    ? whatsappHref(gym.contact.whatsapp, `Hi, I'd like to ask about ${consultation.title.toLowerCase()} at ${gym.name}.`)
    : null;
  return (
    <div id="diet-guidance" data-surface="accent" className="wash-saffron mt-[var(--rhythm)] rounded-3xl px-5 py-10 text-on-accent sm:px-8 md:px-12 md:py-14">
      <div className="grid-12 items-end gap-y-8">
        <SectionIntro
          as="h3"
          id="guidance-heading"
          label="At the gym"
          lines={[consultation.title]}
          tag={consultation.isSample ? "Sample service" : undefined}
          className="col-span-12 lg:col-span-6"
        />
        <div className="col-span-12 lg:col-span-5 lg:col-start-8">
          <p className="text-lead">{consultation.description}</p>
          <p className="mt-3">Ask for it on the trial form and we talk it through when we call.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button {...inPageLink(dietTrialUrl())} variant="dark" className="rounded-full">
              Book a free trial
            </Button>
            {whatsapp ? (
              <Button href={whatsapp} variant="outlineDark" external className="rounded-full">
                Message on WhatsApp
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
