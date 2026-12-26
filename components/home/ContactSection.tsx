import { ContactRows } from "@/components/contact/ContactRows";
import { HoursTable } from "@/components/contact/HoursTable";
import { OpenNowBadge } from "@/components/shared/OpenNowBadge";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { getContactLinks, gym } from "@/lib/gym";
import { inPageLink } from "@/lib/hash";
import { trialUrl } from "@/lib/trial";

/**
 * #contact, from lib/gym.ts only: large call, WhatsApp and email rows (each
 * shown only when set, with a copy button), the hours table with today
 * highlighted (and a sample notice while the hours are examples), and the
 * location as "Surat, Gujarat" only: no address, pin code or map.
 */
export function ContactSection() {
  const contacts = getContactLinks();

  return (
    <Section variant="dark" id="contact" labelledBy="contact-heading">
      <Container>
        <div className="grid-12 gap-y-14">
          <div className="col-span-12 lg:col-span-6">
            <SectionIntro id="contact-heading" label="Contact" lines={["Call, message", "or visit"]}>
              <p>{gym.location.directions}</p>
            </SectionIntro>
            <div className="mt-10">
              {contacts.length > 0 ? (
                <ContactRows links={contacts} />
              ) : (
                <p className="text-lead max-w-[40ch] border-l-4 border-accent pl-5">
                  Send the{" "}
                  <a {...inPageLink(trialUrl())} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
                    trial form
                  </a>{" "}
                  with your number and we call you back.
                </p>
              )}
            </div>
          </div>

          <div className="col-span-12 lg:col-span-5 lg:col-start-8">
            <h3 className="display text-[clamp(2.25rem,4vw,3.25rem)] leading-[0.92]">Opening hours</h3>
            <OpenNowBadge className="mt-6 rounded-full" />
            {gym.hoursAreSample ? (
              <p className="mt-4 text-sm text-fg-muted">Sample hours for this demo site. The gym replaces them with its real hours.</p>
            ) : null}
            <div className="mt-6">
              <HoursTable />
            </div>
            <p className="mt-8 text-lg">
              <span className="font-semibold">Where:</span> {gym.location.text}.
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
