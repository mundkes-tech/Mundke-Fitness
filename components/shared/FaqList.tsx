import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { getContactLinks, gym } from "@/lib/gym";

export type FaqItem = { question: string; answer: ReactNode };

/** Answer for "How do I contact you?": location line plus the contact rows that are configured. */
export function ContactAnswer() {
  const contacts = getContactLinks();
  return (
    <>
      <p>{gym.location.directions}</p>
      {contacts.length > 0 ? (
        <ul className="mt-3">
          {contacts.map((contact) => (
            <li key={contact.kind}>
              <a href={contact.href} className="inline-flex min-h-11 items-center gap-2 text-fg underline underline-offset-4">
                {contact.label}: <span className="tnum">{contact.value}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="mt-3">
        You can also send a message from the{" "}
        <a href="#contact" className="inline-flex min-h-11 items-center text-fg underline underline-offset-4">
          contact section
        </a>
        , or send the trial form with a message.
      </p>
    </>
  );
}

/** Native <details> accordion: works without JavaScript, keyboard and screen readers included. */
export function FaqList({ items, size = "normal" }: { items: FaqItem[]; size?: "normal" | "large" }) {
  return (
    <div className="border-t border-rule">
      {items.map((item) => (
        <details key={item.question} className="faq-item group border-b border-rule">
          <summary
            className={
              size === "large"
                ? "display flex min-h-20 cursor-pointer items-center justify-between gap-6 py-5 text-[clamp(1.75rem,3.4vw,3rem)] leading-[0.95]"
                : "flex min-h-16 cursor-pointer items-center justify-between gap-6 py-4 text-lg font-medium md:text-xl"
            }
          >
            {item.question}
            <Plus
              aria-hidden="true"
              className="size-6 shrink-0 text-link transition-transform duration-200 ease-snap group-open:rotate-45"
            />
          </summary>
          <div className={size === "large" ? "max-w-[62ch] pb-8 text-lg text-fg-muted" : "max-w-[60ch] pb-6 text-fg-muted"}>{item.answer}</div>
        </details>
      ))}
    </div>
  );
}
