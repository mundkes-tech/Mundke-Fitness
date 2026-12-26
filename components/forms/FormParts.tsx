"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, ArrowUpRight, Loader2, MessageCircle, Phone } from "lucide-react";
import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { easeSnap } from "@/components/motion/ease";
import { getContactLinks, gym, phoneHref, whatsappHref } from "@/lib/gym";
import type { FormProblem } from "./use-enquiry-form";

/** Submit button with the site's snap-wipe hover. Disabled with a spinner while sending. */
export function SubmitButton({ pending, children }: { pending: boolean; children: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className={[
        "group relative isolate inline-flex min-h-14 w-full items-center justify-center gap-3 overflow-hidden px-6 sm:w-auto",
        "display bg-accent text-xl tracking-[0.04em] text-on-accent",
        "before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-surface-light",
        "before:transition-transform before:duration-200 before:ease-snap enabled:hover:before:scale-y-100",
        "disabled:cursor-wait",
      ].join(" ")}
    >
      {pending ? (
        <>
          <Loader2 aria-hidden="true" className="size-5 motion-safe:animate-spin" strokeWidth={2.5} />
          <span>Sending</span>
        </>
      ) : (
        <>
          <span>{children}</span>
          <ArrowUpRight aria-hidden="true" className="size-5" strokeWidth={2.25} />
        </>
      )}
    </button>
  );
}

/** Configured contact links as compact text links (empty config renders nothing). */
function ContactFallback() {
  const contacts = getContactLinks();
  if (contacts.length === 0) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-x-6">
      {contacts.map((contact) => (
        <li key={contact.kind}>
          <a
            href={contact.href}
            {...(contact.kind === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4"
          >
            {contact.label} <span className="tnum">{contact.value}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

const problemText: Record<Exclude<FormProblem, null>, string> = {
  unavailable: "We could not save this right now. Please call or message us.",
  "rate-limited": "You have sent a few requests in a short time. Please wait a few minutes, or call or message us.",
};

/** Shown when the server could not take the enquiry. The form keeps every value. */
export function FormProblemAlert({ problem, problemRef }: { problem: FormProblem; problemRef: RefObject<HTMLDivElement | null> }) {
  return (
    <div role="alert" ref={problemRef} tabIndex={-1} className="focus-visible:outline-offset-4">
      {problem ? (
        <div className="flex gap-3 border-l-4 border-alert-on-dark bg-surface-dark p-4">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-alert-on-dark" strokeWidth={2.25} />
          <div>
            <p className="font-medium">{problemText[problem]}</p>
            <ContactFallback />
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Polite, screen-reader-only count after a failed submit. */
export function ErrorCount({ count }: { count: number }) {
  return (
    <p aria-live="polite" className="sr-only">
      {count > 0 ? `${count} ${count === 1 ? "field needs" : "fields need"} a change. The first one has focus.` : ""}
    </p>
  );
}

/**
 * Swaps the form for the success panel: a short fade and rise, or an instant
 * swap with reduced motion. The panel keeps the form's height, so nothing
 * below moves, and its heading takes focus.
 */
export function FormSwap({
  done,
  lockedHeight,
  form,
  success,
}: {
  done: boolean;
  lockedHeight: number | null;
  form: ReactNode;
  success: ReactNode;
}) {
  const reduce = useReducedMotion();
  const transition = reduce ? { duration: 0 } : { duration: 0.45, ease: easeSnap };
  return (
    <div style={done && lockedHeight ? { minHeight: lockedHeight } : undefined}>
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div
            key="success"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={transition}
          >
            {success}
          </motion.div>
        ) : (
          <motion.div key="form" exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ ...transition, duration: reduce ? 0 : 0.2 }}>
            {form}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type SuccessPanelProps = {
  firstName: string;
  summary?: { label: string; value: string }[];
  whatsappMessage: string;
};

/** "Thanks, Name. We'll call you soon." No invented timeframe. */
export function SuccessPanel({ firstName, summary = [], whatsappMessage }: SuccessPanelProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const { whatsapp, phone } = gym.contact;

  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <div>
      <p className="text-meta flex items-center gap-3 font-semibold text-fg-muted uppercase">
        <span aria-hidden="true" className="inline-block size-2.5 bg-accent" />
        Sent
      </p>
      <h3 ref={heading} tabIndex={-1} className="display mt-4 text-[clamp(2.5rem,5vw,4rem)] leading-[0.92] focus:outline-none">
        Thanks{firstName ? `, ${firstName}` : ""}. <span className="text-accent">We&apos;ll call you soon.</span>
      </h3>

      {summary.length > 0 ? (
        <div className="mt-8">
          <h4 className="text-meta font-semibold text-fg-muted uppercase">What you chose</h4>
          <dl className="mt-3 border-t border-rule">
            {summary.map((row) => (
              <div key={row.label} className="grid grid-cols-[9rem_1fr] gap-4 border-b border-rule py-3">
                <dt className="text-fg-muted">{row.label}</dt>
                <dd className="font-medium">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {whatsapp ? (
          <a
            href={whatsappHref(whatsapp, whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="display inline-flex min-h-12 items-center justify-center gap-3 bg-accent px-6 text-lg tracking-[0.04em] text-on-accent"
          >
            <MessageCircle aria-hidden="true" className="size-5" strokeWidth={2.25} />
            Message us on WhatsApp
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : null}
        {phone ? (
          <a
            href={phoneHref(phone)}
            className="display inline-flex min-h-12 items-center justify-center gap-3 border border-field px-6 text-lg tracking-[0.04em]"
          >
            <Phone aria-hidden="true" className="size-5" strokeWidth={2.25} />
            Call {phone}
          </a>
        ) : null}
        <a
          href="#hero"
          className="inline-flex min-h-12 items-center justify-center gap-2 px-2 font-medium underline underline-offset-4 sm:justify-start"
        >
          Back to the top
        </a>
      </div>
    </div>
  );
}
