import { Blobs } from "@/components/onepage/Blobs";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { getPlans, getProgrammes } from "@/lib/data";
import { EmptySection } from "./EmptySection";
import { PlanFinder } from "./PlanFinder";

const LINES = ["Find", "my plan"];

/**
 * #find-my-plan: the quiz as a glass card over a deep green gradient with
 * slow light drifting behind it; the heading sticks on the left on desktop.
 * With no plans in the database it shows the quiet "not available" message.
 */
export async function PlanFinderSection() {
  const [plans, programmes] = await Promise.all([getPlans(), getProgrammes()]);
  if (plans.length === 0) return <EmptySection id="find-my-plan" label="Plan finder" lines={LINES} variant="surface" />;
  const anySample = plans.some((plan) => plan.isSample);

  return (
    <Section variant="surface" id="find-my-plan" labelledBy="finder-heading" className="wash-green isolate overflow-hidden">
      <Blobs />
      <Container>
        <div className="grid-12 gap-y-10">
          <div className="col-span-12 lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+40px)]">
              <SectionIntro id="finder-heading" label="Plan finder" lines={LINES} tag={anySample ? "Sample plans" : undefined}>
                <p>Three quick questions and an optional fourth, one suggestion. Your answers stay in this browser.</p>
              </SectionIntro>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-7 lg:col-start-6">
            <PlanFinder
              programmes={programmes.map(({ slug, name }) => ({ slug, name }))}
              plans={plans.map(({ slug, name, price, billingPeriod, isPopular, isSample }) => ({
                slug,
                name,
                price,
                billingPeriod,
                isPopular,
                isSample,
              }))}
            />
          </div>
        </div>
      </Container>
    </Section>
  );
}
