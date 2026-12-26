import { AlertCircle, Check, ChevronDown } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { HONEYPOT_FIELD } from "@/lib/enquiry-schemas";

/*
 * Form fields for the dark form panel. Visible labels, 16px text, 48px tall
 * controls, errors below the field in alert-on-dark (8.1:1 on surface-dark-alt) with an
 * icon, wired with aria-invalid and aria-describedby. Optional fields say so;
 * every other field is required.
 */

const control =
  "block min-h-12 w-full rounded-none border border-field-dark bg-surface-dark px-4 text-base text-on-dark " +
  "focus-visible:outline-offset-0 aria-invalid:border-alert-on-dark disabled:opacity-60";

type FieldShellProps = {
  id: string;
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
};

export function describedBy(id: string, hint?: ReactNode, error?: string): string | undefined {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

export function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${id}-error`} className="mt-2 flex items-start gap-2 text-sm text-alert-on-dark">
      <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={2.25} />
      <span>{error}</span>
    </p>
  );
}

function Label({ id, label, optional }: { id: string; label: string; optional?: boolean }) {
  return (
    <label htmlFor={id} className="flex flex-wrap items-baseline gap-x-2 font-medium">
      {label}
      {optional ? <span className="text-meta font-normal text-fg-muted uppercase">Optional</span> : null}
    </label>
  );
}

function FieldShell({ id, label, optional, hint, error, className, children }: FieldShellProps) {
  return (
    <div className={className}>
      <Label id={id} label={label} optional={optional} />
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-fg-muted">
          {hint}
        </p>
      ) : null}
      {children}
      <FieldError id={id} error={error} />
    </div>
  );
}

type TextFieldProps = Omit<ComponentPropsWithoutRef<"input">, "id" | "className"> & {
  id: string;
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  className?: string;
  /** Fixed text shown inside the field before the value, e.g. "+91". */
  prefix?: string;
};

export function TextField({ id, label, optional, hint, error, className, prefix, ...input }: TextFieldProps) {
  const field = (
    <input
      id={id}
      name={id}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, hint, error)}
      className={cn(control, prefix ? "border-l-0 pl-3" : "mt-2")}
      {...input}
    />
  );
  return (
    <FieldShell id={id} label={label} optional={optional} hint={hint} error={error} className={className}>
      {prefix ? (
        <div className="mt-2 flex">
          <span
            aria-hidden="true"
            className={cn(
              "tnum inline-flex min-h-12 shrink-0 items-center border border-r-0 border-field bg-panel px-3 text-base text-fg",
              error && "border-alert-on-dark",
            )}
          >
            {prefix}
          </span>
          {field}
        </div>
      ) : (
        field
      )}
    </FieldShell>
  );
}

type SelectFieldProps = Omit<ComponentPropsWithoutRef<"select">, "id" | "className"> & {
  id: string;
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  className?: string;
  /** First, empty option. */
  placeholder: string;
  options: readonly { value: string; label: string }[];
};

export function SelectField({ id, label, optional, hint, error, className, placeholder, options, ...select }: SelectFieldProps) {
  return (
    <FieldShell id={id} label={label} optional={optional} hint={hint} error={error} className={className}>
      <div className="relative mt-2">
        <select
          id={id}
          name={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(control, "appearance-none pr-12")}
          {...select}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-fg-muted"
          strokeWidth={2}
        />
      </div>
    </FieldShell>
  );
}

type TextAreaFieldProps = Omit<ComponentPropsWithoutRef<"textarea">, "id" | "className" | "value"> & {
  id: string;
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  className?: string;
  value: string;
  maxChars: number;
};

/** Textarea with a live character counter (announced politely near the limit only). */
export function TextAreaField({ id, label, optional, hint, error, className, value, maxChars, ...area }: TextAreaFieldProps) {
  const left = maxChars - value.length;
  const near = left <= Math.min(50, Math.round(maxChars * 0.1));
  return (
    <FieldShell id={id} label={label} optional={optional} hint={hint} error={error} className={className}>
      <textarea
        id={id}
        name={id}
        value={value}
        rows={4}
        aria-invalid={error ? true : undefined}
        aria-describedby={[describedBy(id, hint, error), `${id}-count`].filter(Boolean).join(" ")}
        className={cn(control, "mt-2 resize-y py-3 leading-normal")}
        {...area}
      />
      <p id={`${id}-count`} className={cn("tnum mt-2 text-sm", left < 0 ? "text-alert-on-dark" : "text-fg-muted")}>
        {left >= 0 ? `${left} characters left` : `${-left} characters over the limit`}
      </p>
      {/* Screen readers hear the count only when it matters. */}
      <p aria-live="polite" className="sr-only">
        {near ? (left >= 0 ? `${left} characters left` : `${-left} characters over the limit`) : ""}
      </p>
    </FieldShell>
  );
}

type CheckboxFieldProps = {
  id: string;
  label: ReactNode;
  checked: boolean;
  error?: string;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
};

/** A 24px box inside a 44px tall label, so the whole row is the tap target. */
export function CheckboxField({ id, label, checked, error, disabled, onChange, className }: CheckboxFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-4 py-2">
        <span className="relative mt-0.5 inline-flex size-6 shrink-0">
          <input
            id={id}
            name={id}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={(event) => onChange(event.target.checked)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="peer size-6 cursor-pointer appearance-none rounded-none border-2 border-field-dark bg-surface-dark checked:border-accent checked:bg-accent aria-invalid:border-alert-on-dark"
          />
          <Check
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-auto size-4 text-ink opacity-0 peer-checked:opacity-100"
            strokeWidth={3}
          />
        </span>
        <span>{label}</span>
      </label>
      <FieldError id={id} error={error} />
    </div>
  );
}

/** Hidden from people (off screen, not focusable, not announced); simple bots fill it. */
export function Honeypot({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label htmlFor={HONEYPOT_FIELD}>Leave this field empty</label>
      <input
        id={HONEYPOT_FIELD}
        name={HONEYPOT_FIELD}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
