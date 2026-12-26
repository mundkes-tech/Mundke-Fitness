"use client";

import { X } from "lucide-react";
import { useCallback, useRef, type ReactNode } from "react";
import { previousHash as lastHash } from "@/lib/hash";
import { lockScroll, unlockScroll } from "@/lib/scroll-lock";
import { useHashTarget } from "@/lib/use-hash-target";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

type SlideOverProps = {
  /** Element id and hash, e.g. "privacy" or "programme-cardio". */
  id: string;
  /** Section to return to when closed without JavaScript, e.g. "programmes". */
  returnTo: string;
  labelledBy: string;
  children: ReactNode;
};

/**
 * Glass panel that slides in from the right, opened by its hash (#privacy,
 * #programme-<slug>). A native modal <dialog>: focus moves inside, Tab stays
 * inside, Escape closes, the page behind is inert and does not scroll, and
 * focus goes back to the link that opened it. Closing puts the hash back to
 * where the visitor was. Back and forward open and close it too.
 * Without JavaScript the dialog shows through :target (see globals.css) and
 * the close control is a plain link back to the section.
 */
export function SlideOver({ id, returnTo, labelledBy, children }: SlideOverProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);
  const previousHash = useRef<string>("");
  const locked = useRef(false);

  const release = useCallback(() => {
    if (!locked.current) return;
    locked.current = false;
    unlockScroll();
  }, []);

  const open = useCallback(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    opener.current = document.activeElement;
    const back = lastHash();
    previousHash.current = back.startsWith(`#${id}`) ? `#${returnTo}` : back;
    dialog.showModal();
    if (!locked.current) {
      locked.current = true;
      lockScroll();
    }
  }, [id, returnTo]);

  const close = useCallback(() => {
    release();
    ref.current?.close();
  }, [release]);

  useHashTarget(id, open, () => {
    if (ref.current?.open) close();
  });

  const onClose = () => {
    release();
    // Still on this panel's hash (Escape, close button): return to where the visitor was.
    if (window.location.hash.replace(/^#/, "").split("?")[0] === id) {
      history.replaceState(history.state, "", `${window.location.pathname}${window.location.search}${previousHash.current}`);
    }
    const active = document.activeElement;
    if ((!active || active === document.body || ref.current?.contains(active)) && opener.current instanceof HTMLElement) {
      opener.current.focus({ preventScroll: true });
    }
  };

  return (
    <dialog
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      className="slide-over"
      onClose={onClose}
      onKeyDown={(event) => {
        // A modal dialog lets Tab leave for the browser's own controls; keep it in the panel.
        if (event.key !== "Tab" || !ref.current) return;
        const items = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }}
      onClick={(event) => {
        // A click on the backdrop (the dialog box itself, outside the panel) closes it.
        if (event.target === ref.current) close();
      }}
    >
      <div className="slide-over-panel glass" data-surface="dark" data-lenis-prevent>
        <a
          href={`#${returnTo}`}
          data-close
          onClick={(event) => {
            event.preventDefault();
            close();
          }}
          className="absolute top-3 right-3 z-10 inline-flex size-11 items-center justify-center rounded-full border border-on-dark/25 text-on-dark"
        >
          <X aria-hidden="true" className="size-5" />
          <span className="sr-only">Close</span>
        </a>
        {children}
      </div>
    </dialog>
  );
}
