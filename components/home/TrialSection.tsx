import { TrialForm } from "@/components/forms/TrialForm";
import { Blobs } from "@/components/onepage/Blobs";
import { OpenNowBadge } from "@/components/shared/OpenNowBadge";
import { TrialOffers } from "@/components/trial/TrialOffers";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { getPlans, getProgrammes } from "@/lib/data";

const BRING = ["Comfortable clothes you can move in", "Training shoes", "A water bottle"];

/** The form needs the programme and plan lists from the database (empty lists simply leave those selects out). */
async function TrialFormWithData() {
  const [programmes, plans] = await Promise.all([getProgrammes(), getPlans()]);
  return <TrialForm programmes={programmes.map(({ slug, name }) => ({ slug, name }))} plans={plans.map(({ slug, name }) => ({ slug, name }))} />;
}

/**
 * #trial: the free-trial form as a glass card over a deep green gradient with
 * slow light behind it; what to bring and any active offers beside it.
 * Nothing is paid or booked here: the form stores an enquiry and we call.
 */
export function TrialSection() {
  return (
    <Section variant="dark" id="trial" labelledBy="trial-heading" className="wash-green isolate overflow-hidden">
      <Blobs />
      <Container>
        <div className="grid-12 gap-y-12">
          <div className="col-span-12 space-y-10 lg:col-span-4">
            <SectionIntro id="trial-heading" label="Free trial" lines={["Book a", "free trial"]}>
              <p>Send your details and we call you to arrange a session. No payment on this website.</p>
            </SectionIntro>
            <OpenNowBadge className="rounded-full" />
            <div>
              <h3 className="display text-3xl leading-none">What to bring</h3>
              <ul className="mt-5 border-t border-rule">
                {BRING.map((item) => (
                  <li key={item} className="flex items-center gap-4 border-b border-rule py-3 text-lg">
                    <span aria-hidden="true" className="inline-block size-2.5 shrink-0 rounded-full bg-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <TrialOffers />
          </div>

          <div data-surface="dark" className="glass col-span-12 rounded-3xl p-5 sm:p-8 lg:col-span-7 lg:col-start-6 lg:p-12">
            <TrialFormWithData />
          </div>
        </div>
      </Container>
    </Section>
  );
}
