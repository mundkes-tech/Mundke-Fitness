import { MessageCircle } from "lucide-react";
import { gym, whatsappHref } from "@/lib/gym";

/**
 * Floating WhatsApp link. Renders nothing unless gym.contact.whatsapp is set.
 * Sits above the phone dock (--dock-h).
 */
export function WhatsAppButton() {
  if (!gym.contact.whatsapp) return null;
  return (
    <div className="fixed right-[max(20px,env(safe-area-inset-right))] bottom-[calc(var(--dock-h)+16px)] z-40 lg:bottom-[max(20px,env(safe-area-inset-bottom))]">
      <a
        href={whatsappHref(gym.contact.whatsapp)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Message us on WhatsApp (opens in a new tab)"
        className="inline-flex size-14 items-center justify-center bg-accent text-on-accent transition-transform duration-200 ease-snap hover:-translate-y-1"
      >
        <MessageCircle aria-hidden="true" className="size-7" strokeWidth={2} />
      </a>
    </div>
  );
}
