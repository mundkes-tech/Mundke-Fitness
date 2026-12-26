import { MessageCircle, Phone } from "lucide-react";
import { MaskHeadline } from "@/components/motion/MaskHeadline";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { gym, phoneHref, whatsappHref } from "@/lib/gym";
import { trialUrl } from "@/lib/trial";

type FinalCtaProps = {
  lines?: string[];
  text?: string;
  /** Pre-filled WhatsApp message. Used only when a WhatsApp number is set. */
  whatsappMessage?: string;
};

/** #closing: the one full-width saffron band (saffron to deeper orange). Phone and WhatsApp buttons appear only when set in lib/gym.ts. */
export function FinalCta({
  lines = ["Come in and", "look around."],
  text = gym.location.directions,
  whatsappMessage,
}: FinalCtaProps) {
  const { phone, whatsapp } = gym.contact;

  return (
    <Section variant="accent" edge="top" id="closing" labelledBy="cta-heading" className="wash-saffron">
      <Container>
        <MaskHeadline
          id="cta-heading"
          lines={lines}
          className="display text-[clamp(3.5rem,11vw,12rem)] leading-[0.84]"
        />
        <div className="mt-10 flex flex-col gap-8 md:mt-14 md:flex-row md:items-end md:justify-between">
          <p className="text-lead max-w-[36ch]">{text}</p>
          <div className="flex flex-wrap gap-3">
            <Button href={trialUrl()} variant="dark" className="rounded-full">
              Book a free trial
            </Button>
            {phone ? (
              <Button
                href={phoneHref(phone)}
                variant="outlineDark"
                className="rounded-full"
                arrow={false}
                icon={<Phone className="size-5" strokeWidth={2.25} />}
              >
                Call {phone}
              </Button>
            ) : null}
            {whatsapp ? (
              <Button
                href={whatsappHref(whatsapp, whatsappMessage)}
                external
                variant="outlineDark"
                className="rounded-full"
                arrow={false}
                icon={<MessageCircle className="size-5" strokeWidth={2.25} />}
              >
                WhatsApp
              </Button>
            ) : null}
          </div>
        </div>
      </Container>
    </Section>
  );
}
