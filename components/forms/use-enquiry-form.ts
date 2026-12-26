"use client";

import { useEffect, useLayoutEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { HONEYPOT_FIELD, type EnquiryResult, type FieldErrors } from "@/lib/enquiry-schemas";

type Values = Record<string, string | boolean>;

type Options<V extends Values> = {
  initial: V;
  /** Starting state from a no-JavaScript submit (the page came back from the server). */
  initialErrors?: FieldErrors;
  initialProblem?: FormProblem;
  initialDone?: { firstName: string; values: V } | null;
  /** Full validation; returns the first error per field. */
  validate: (values: V) => FieldErrors;
  submit: (payload: V & { [HONEYPOT_FIELD]: string }) => Promise<EnquiryResult>;
};

export type FormProblem = "rate-limited" | "unavailable" | null;

/**
 * State for an enquiry form, following the form guidance used on this site:
 * - a field is checked when the visitor leaves it with something typed, and
 *   re-checked as they fix an error; empty required fields are reported on submit;
 * - values are never cleared after a failed submit;
 * - after a failed submit, focus moves to the first field with an error;
 * - the submit button is disabled while the request runs.
 */
export function useEnquiryForm<V extends Values>({
  initial,
  initialErrors = {},
  initialProblem = null,
  initialDone = null,
  validate,
  submit,
}: Options<V>) {
  const [values, setValues] = useState<V>(initial);
  const [errors, setErrors] = useState<FieldErrors>(initialErrors);
  const [trap, setTrap] = useState("");
  const [problem, setProblem] = useState<FormProblem>(initialProblem);
  const [done, setDone] = useState<{ firstName: string; values: V } | null>(initialDone);
  const [pending, startTransition] = useTransition();
  const [focusRequest, setFocusRequest] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const problemRef = useRef<HTMLDivElement>(null);
  /** Height of the form when it was sent, kept for the success panel so nothing below moves. */
  const [lockedHeight, setLockedHeight] = useState<number | null>(null);

  useEffect(() => {
    if (focusRequest === 0) return;
    const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    first?.focus();
  }, [focusRequest]);

  useEffect(() => {
    if (problem) problemRef.current?.focus();
  }, [problem]);

  // The latest values, also between renders: two quick events (a blur and a click)
  // must never build on an old copy and undo each other.
  const latest = useRef(values);
  useLayoutEffect(() => {
    latest.current = values;
  }, [values]);

  function setValue<K extends keyof V>(name: K, value: V[K]) {
    const next = { ...latest.current, [name]: value };
    latest.current = next;
    setValues((current) => ({ ...current, [name]: value }));
    // Live re-check only for a field already showing an error, so it clears as it is fixed.
    setErrors((current) => (current[name as string] ? { ...current, [name]: validate(next)[name as string] } : current));
  }

  function onBlur(name: keyof V) {
    const now = latest.current;
    const value = now[name];
    setErrors((current) => {
      if (typeof value === "string" && value.trim() === "" && !current[name as string]) return current;
      const message = validate(now)[name as string];
      return current[name as string] === message ? current : { ...current, [name]: message };
    });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const values = latest.current;
    const found = validate(values);
    setErrors(found);
    setProblem(null);
    if (Object.values(found).some(Boolean)) {
      setFocusRequest((count) => count + 1);
      return;
    }
    const height = formRef.current?.offsetHeight ?? null;
    startTransition(async () => {
      let result: EnquiryResult;
      try {
        result = await submit({ ...values, [HONEYPOT_FIELD]: trap });
      } catch {
        result = { ok: false, reason: "unavailable" };
      }
      if (result.ok) {
        setLockedHeight(height);
        setDone({ firstName: result.firstName, values });
      } else if (result.reason === "invalid") {
        setErrors(result.errors);
        setFocusRequest((count) => count + 1);
      } else {
        setProblem(result.reason);
      }
    });
  }

  /** Hints from a link (#trial?plan=...): fills fields without validating or counting them as typed. */
  function applyHints(partial: Partial<V>) {
    latest.current = { ...latest.current, ...partial };
    setValues((current) => ({ ...current, ...partial }));
  }

  const errorCount = Object.values(errors).filter(Boolean).length;

  return {
    values,
    errors,
    errorCount,
    setValue,
    applyHints,
    onBlur,
    onSubmit,
    pending,
    problem,
    problemRef,
    formRef,
    trap,
    setTrap,
    done,
    lockedHeight,
  };
}
