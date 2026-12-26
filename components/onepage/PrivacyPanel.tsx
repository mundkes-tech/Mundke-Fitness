import type { ReactNode } from "react";
import { getContactLinks, gym } from "@/lib/gym";
import { inPageLink } from "@/lib/hash";
import { PRIVACY_ID } from "@/lib/sections";
import { trialUrl } from "@/lib/trial";
import { SlideOver } from "./SlideOver";

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-rule pt-6">
      <h3 id={id} className="display text-[clamp(1.75rem,4vw,2.25rem)] leading-[0.95]">
        {title}
      </h3>
      <div className="mt-3 space-y-3 text-fg-muted [&_strong]:font-semibold [&_strong]:text-fg">{children}</div>
    </section>
  );
}

/**
 * Privacy, in plain English, as a glass slide-over opened from the footer
 * (#privacy). It matches what the trial form really does. Deletion requests go
 * through the contact details in lib/gym.ts, or the trial form when none are set.
 */
export function PrivacyPanel() {
  const contacts = getContactLinks();

  return (
    <SlideOver id={PRIVACY_ID} returnTo="contact" labelledBy="privacy-title">
      <div className="space-y-8 p-6 pt-16 md:p-10 md:pt-16">
        <div>
          <p className="text-meta font-semibold text-fg-muted uppercase">Privacy</p>
          <h2 id="privacy-title" className="display mt-3 text-[clamp(2.5rem,7vw,3.75rem)] leading-[0.9]">
            Your details
          </h2>
          <p className="text-lead mt-4">What the trial form collects, why, and how to ask us to delete it.</p>
          {gym.demoNotice ? <p className="mt-3 text-sm text-fg-muted">{gym.demoNotice}</p> : null}
        </div>

        <Part id="privacy-collect" title="What the form collects">
          <p>
            <strong>Trial form:</strong> your name, phone number, email if you give one, the age confirmation, your goal, training
            experience, the programme and plan you are interested in, your preferred time and date, who referred you if you say, your
            message, and, if you tick it, your interest in diet guidance and your food preference.
          </p>
          <p>
            To stop misuse of the form we keep a scrambled code made from your internet address (a salted hash). The address itself
            is never stored or logged.
          </p>
        </Part>

        <Part id="privacy-why" title="Why">
          <p>To call you back and arrange your free trial.</p>
        </Part>

        <Part id="privacy-where" title="Where it is kept">
          <p>
            In the gym&apos;s database. It is not sold or shared. There are no payments, accounts or bookings on this website.
          </p>
        </Part>

        <Part id="privacy-health" title="No health information">
          <p>
            The website never asks for health information: no injuries, conditions or weight. A food preference is not health
            information. Tell us anything we should know when we call.
          </p>
        </Part>

        <Part id="privacy-delete" title="Deleting your details">
          {contacts.length > 0 ? (
            <>
              <p>Ask us to delete them through:</p>
              <ul className="space-y-1">
                {contacts.map((contact) => (
                  <li key={contact.kind}>
                    <a href={contact.href} className="inline-flex min-h-11 items-center gap-2 text-fg underline underline-offset-4">
                      {contact.label} <span className="tnum">{contact.value}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>
              Ask us when we call, or send the{" "}
              <a {...inPageLink(trialUrl())} className="inline-flex min-h-11 items-center text-fg underline underline-offset-4">
                trial form
              </a>{" "}
              with a message asking us to delete your details.
            </p>
          )}
        </Part>
      </div>
    </SlideOver>
  );
}
