import { ArrowUp } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Wordmark } from "@/components/ui/Wordmark";
import { getContactLinks, getSocialLinks, gym } from "@/lib/gym";
import { PRIVACY_ID } from "@/lib/sections";

/**
 * The closing block: wordmark, "Surat, Gujarat", contact rows and social
 * links only when set in lib/gym.ts, the demo notice, the Privacy panel link
 * and back to top. The page reserves the phone dock's height below it.
 */
export function Footer() {
  const contacts = getContactLinks();
  const socials = getSocialLinks();

  return (
    <footer className="relative overflow-hidden border-t border-line-dark bg-surface-dark pt-16 text-on-dark">
      <Container>
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <a href="#hero" className="inline-flex min-h-11 items-center text-[2.75rem]" aria-label={`${gym.name}, back to the top`}>
              <Wordmark />
            </a>
            <p className="text-lead mt-3">{gym.location.text}</p>
          </div>

          {contacts.length > 0 || socials.length > 0 ? (
            <ul className="flex flex-wrap gap-x-8">
              {contacts.map((contact) => (
                <li key={contact.kind}>
                  <a href={contact.href} className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline">
                    <span className="text-muted-on-dark">{contact.label}</span>
                    <span className="tnum">{contact.value}</span>
                  </a>
                </li>
              ))}
              {socials.map((social) => (
                <li key={social.href}>
                  <a href={social.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line-dark py-8 text-sm text-muted-on-dark md:flex-row md:items-center md:justify-between">
          {gym.demoNotice ? (
            <p className="flex items-start gap-3">
              <span aria-hidden="true" className="mt-1.5 inline-block size-2 shrink-0 rounded-full bg-accent" />
              {gym.demoNotice}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-x-6">
            <a href={`#${PRIVACY_ID}`} className="inline-flex min-h-11 items-center font-semibold text-on-dark underline underline-offset-4">
              Privacy
            </a>
            <a href="#hero" className="inline-flex min-h-11 items-center gap-2 font-semibold text-on-dark underline-offset-4 hover:underline">
              <ArrowUp aria-hidden="true" className="size-4 text-accent" />
              Back to top
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
