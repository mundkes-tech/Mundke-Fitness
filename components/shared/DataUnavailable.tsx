import { getContactLinks } from "@/lib/gym";

/**
 * The quiet message a data section shows when the database is missing,
 * unreachable or empty. A plain message, never an error. Contact rows appear
 * only when they are set in lib/gym.ts. The section around it is marked
 * empty (Section `empty`), so it gets no dot or dock item.
 */
export function DataUnavailable({ className }: { className?: string }) {
  const contacts = getContactLinks();
  return (
    <div role="status" className={className ?? "max-w-[56ch] border-l-4 border-accent pl-6"}>
      <p className="display text-[clamp(2rem,4vw,3.25rem)] leading-[0.95]">Details are not available right now.</p>
      <p className="text-lead mt-4 text-fg-muted">Please call or message us.</p>
      {contacts.length > 0 ? (
        <ul className="mt-4">
          {contacts.map((contact) => (
            <li key={contact.kind}>
              <a href={contact.href} className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4">
                {contact.label}: <span className="tnum">{contact.value}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
