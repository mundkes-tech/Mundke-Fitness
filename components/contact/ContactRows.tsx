"use client";

import { Check, Copy, Mail, MessageCircle, Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ContactLink } from "@/lib/gym";

const icons = { phone: Phone, whatsapp: MessageCircle, email: Mail };
const nouns = { phone: "Phone number", whatsapp: "WhatsApp number", email: "Email address" };

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers and non-secure contexts: copy through a hidden textarea.
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

/**
 * Large tappable rows (56px) for each configured contact method, each with a
 * Copy button. One polite live region announces "copied" for screen readers;
 * the button itself shows a check for two seconds.
 */
export function ContactRows({ links }: { links: ContactLink[] }) {
  const [copied, setCopied] = useState<ContactLink["kind"] | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function onCopy(link: ContactLink) {
    const ok = await copyText(link.value);
    clearTimeout(timer.current);
    setCopied(ok ? link.kind : null);
    setAnnouncement(ok ? `${nouns[link.kind]} copied.` : `Could not copy. Select the ${nouns[link.kind].toLowerCase()} instead.`);
    timer.current = setTimeout(() => {
      setCopied(null);
      setAnnouncement("");
    }, 2000);
  }

  return (
    <>
      <ul className="border-t border-rule">
        {links.map((link) => {
          const Icon = icons[link.kind];
          const isCopied = copied === link.kind;
          return (
            <li key={link.kind} className="flex items-stretch border-b border-rule">
              <a
                href={link.href}
                {...(link.kind === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex min-h-20 min-w-0 flex-1 items-center gap-5 py-3 pr-4"
              >
                <span aria-hidden="true" className="wash-saffron inline-flex size-12 shrink-0 items-center justify-center rounded-full text-on-accent">
                  <Icon className="size-5" strokeWidth={2.25} />
                </span>
                <span className="min-w-0">
                  <span className="display block text-[clamp(2rem,4vw,3rem)] leading-none">{link.label}</span>
                  <span className="tnum block truncate text-lg text-fg-muted can-hover:group-hover:text-fg">{link.value}</span>
                </span>
                {link.kind === "whatsapp" ? <span className="sr-only">(opens in a new tab)</span> : null}
              </a>
              <button
                type="button"
                onClick={() => onCopy(link)}
                aria-label={`Copy ${nouns[link.kind].toLowerCase()}`}
                className="text-meta inline-flex min-h-14 min-w-14 shrink-0 items-center justify-center gap-2 border-l border-rule px-4 font-semibold uppercase"
              >
                {isCopied ? (
                  <Check aria-hidden="true" className="size-4 text-accent" strokeWidth={2.5} />
                ) : (
                  <Copy aria-hidden="true" className="size-4" strokeWidth={2.25} />
                )}
                <span aria-hidden="true" className="inline-block w-[3.75rem] text-left">
                  {isCopied ? "Copied" : "Copy"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
