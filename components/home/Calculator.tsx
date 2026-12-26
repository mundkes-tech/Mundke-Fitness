"use client";

import { ArrowRight } from "lucide-react";
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ACTIVITY_LEVELS,
  BMI_BANDS,
  calculate,
  cmToFeetInches,
  heightInCm,
  validateCalculator,
  type ActivityId,
  type CalculatorInput,
  type CalculatorResult,
  type FieldName,
  type HeightUnit,
  type Sex,
} from "@/lib/body-metrics";
import { cn } from "@/lib/cn";
import { dietUrl } from "@/lib/diet";
import { inPageLink } from "@/lib/hash";
import { formatCalories } from "@/lib/format";

const SCALE_MIN = 15;
const SCALE_MAX = 40;

const initialInput: CalculatorInput = {
  age: "",
  sex: "",
  heightUnit: "cm",
  heightCm: "",
  feet: "",
  inches: "",
  weightKg: "",
  activity: "light",
};

const fieldTargets: Record<FieldName, string> = {
  age: "age",
  sex: "sex-male",
  height: "height-cm",
  weightKg: "weight",
};

const inputClass =
  "tnum h-12 w-full border-2 border-ink bg-transparent px-3 text-lg text-ink aria-[invalid=true]:border-alert";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-sm font-medium text-alert">
      {message}
    </p>
  );
}

function Segment({
  name,
  value,
  checked,
  onChange,
  id,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  id?: string;
  children: ReactNode;
}) {
  return (
    <label className="relative flex-1">
      <input id={id} type="radio" name={name} value={value} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="flex min-h-12 cursor-pointer items-center justify-center border-2 border-ink px-3 font-medium peer-checked:bg-surface-dark peer-checked:text-on-dark peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ink">
        {children}
      </span>
    </label>
  );
}

/** BMI and daily calorie estimate. Runs in the browser only: nothing is stored or sent. */
export function Calculator() {
  const uid = useId();
  const [input, setInput] = useState<CalculatorInput>(initialInput);
  const [touched, setTouched] = useState<Set<FieldName>>(() => new Set());
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<CalculatorResult | null>(null);
  const summary = useRef<HTMLDivElement>(null);

  const errors = validateCalculator(input);
  const shown = (field: FieldName) => (submitted || touched.has(field) ? errors[field] : undefined);
  const errorId = (field: FieldName) => `${uid}-${field}-error`;
  const summaryErrors = submitted ? (Object.entries(errors) as [FieldName, string][]) : [];

  const update = (patch: Partial<CalculatorInput>) => setInput((current) => ({ ...current, ...patch }));
  const touch = (field: FieldName) => setTouched((current) => new Set(current).add(field));

  function switchUnit(unit: HeightUnit) {
    if (unit === input.heightUnit) return;
    const cm = heightInCm(input);
    const valid = typeof cm === "number" && !Number.isNaN(cm) && cm > 0;
    if (unit === "ftin") {
      const converted = valid ? cmToFeetInches(cm) : null;
      update({ heightUnit: unit, feet: converted ? String(converted.feet) : "", inches: converted ? String(converted.inches) : "" });
    } else {
      update({ heightUnit: unit, heightCm: valid ? String(Math.round(cm)) : "" });
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const next = calculate(input);
    setResult(next);
    if (!next) requestAnimationFrame(() => summary.current?.focus());
  }

  const markerPercent = result
    ? Math.min(100, Math.max(0, ((result.bmi - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100))
    : 0;

  return (
    <div>
      <form noValidate onSubmit={onSubmit} aria-describedby={`${uid}-privacy`}>
        {summaryErrors.length > 0 ? (
          <div
            ref={summary}
            tabIndex={-1}
            aria-labelledby={`${uid}-summary-title`}
            className="mb-8 border-l-4 border-alert bg-ink/5 p-5"
          >
            <h3 id={`${uid}-summary-title`} className="font-semibold">
              Check {summaryErrors.length === 1 ? "this answer" : "these answers"}
            </h3>
            <ul className="mt-2 space-y-1">
              {summaryErrors.map(([field, message]) => (
                <li key={field}>
                  <a
                    href={`#${field === "height" && input.heightUnit === "ftin" ? "height-feet" : fieldTargets[field]}`}
                    className="inline-flex min-h-11 items-center font-medium text-alert underline underline-offset-4"
                  >
                    {message}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="grid gap-x-(--gutter) gap-y-7 sm:grid-cols-2">
          <div>
            <label htmlFor="age" className="mb-2 block font-medium">
              Age <span className="text-muted-on-light">(years)</span>
            </label>
            <input
              id="age"
              inputMode="numeric"
              autoComplete="off"
              value={input.age}
              onChange={(event) => update({ age: event.target.value })}
              onBlur={() => touch("age")}
              aria-invalid={Boolean(shown("age"))}
              aria-describedby={shown("age") ? errorId("age") : undefined}
              className={inputClass}
            />
            <FieldError id={errorId("age")} message={shown("age")} />
          </div>

          <fieldset aria-describedby={shown("sex") ? errorId("sex") : undefined}>
            <legend className="mb-2 font-medium">
              Sex <span className="text-muted-on-light">(for the calorie formula)</span>
            </legend>
            <div className="flex gap-2" onBlur={() => touch("sex")}>
              {(["male", "female"] as Sex[]).map((sex) => (
                <Segment
                  key={sex}
                  id={`sex-${sex}`}
                  name="sex"
                  value={sex}
                  checked={input.sex === sex}
                  onChange={() => update({ sex })}
                >
                  {sex === "male" ? "Male" : "Female"}
                </Segment>
              ))}
            </div>
            <FieldError id={errorId("sex")} message={shown("sex")} />
          </fieldset>

          <fieldset className="sm:col-span-2" aria-describedby={shown("height") ? errorId("height") : undefined}>
            <legend className="mb-2 font-medium">Height</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex gap-2" role="radiogroup" aria-label="Height unit">
                <Segment name="height-unit" value="cm" checked={input.heightUnit === "cm"} onChange={() => switchUnit("cm")}>
                  cm
                </Segment>
                <Segment name="height-unit" value="ftin" checked={input.heightUnit === "ftin"} onChange={() => switchUnit("ftin")}>
                  ft and in
                </Segment>
              </div>
              {input.heightUnit === "cm" ? (
                <div className="flex items-center gap-2">
                  <input
                    id="height-cm"
                    inputMode="decimal"
                    autoComplete="off"
                    aria-label="Height in centimetres"
                    value={input.heightCm}
                    onChange={(event) => update({ heightCm: event.target.value })}
                    onBlur={() => touch("height")}
                    aria-invalid={Boolean(shown("height"))}
                    aria-describedby={shown("height") ? errorId("height") : undefined}
                    className={inputClass}
                  />
                  <span aria-hidden="true" className="w-8 text-muted-on-light">cm</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    id="height-feet"
                    inputMode="numeric"
                    autoComplete="off"
                    aria-label="Height, feet"
                    value={input.feet}
                    onChange={(event) => update({ feet: event.target.value })}
                    onBlur={() => touch("height")}
                    aria-invalid={Boolean(shown("height"))}
                    aria-describedby={shown("height") ? errorId("height") : undefined}
                    className={inputClass}
                  />
                  <span aria-hidden="true" className="text-muted-on-light">ft</span>
                  <input
                    id="height-inches"
                    inputMode="decimal"
                    autoComplete="off"
                    aria-label="Height, inches"
                    value={input.inches}
                    onChange={(event) => update({ inches: event.target.value })}
                    onBlur={() => touch("height")}
                    aria-invalid={Boolean(shown("height"))}
                    aria-describedby={shown("height") ? errorId("height") : undefined}
                    className={inputClass}
                  />
                  <span aria-hidden="true" className="text-muted-on-light">in</span>
                </div>
              )}
            </div>
            <FieldError id={errorId("height")} message={shown("height")} />
          </fieldset>

          <div>
            <label htmlFor="weight" className="mb-2 block font-medium">
              Weight <span className="text-muted-on-light">(kg)</span>
            </label>
            <input
              id="weight"
              inputMode="decimal"
              autoComplete="off"
              value={input.weightKg}
              onChange={(event) => update({ weightKg: event.target.value })}
              onBlur={() => touch("weightKg")}
              aria-invalid={Boolean(shown("weightKg"))}
              aria-describedby={shown("weightKg") ? errorId("weightKg") : undefined}
              className={inputClass}
            />
            <FieldError id={errorId("weightKg")} message={shown("weightKg")} />
          </div>

          <div>
            <label htmlFor="activity" className="mb-2 block font-medium">
              Activity level
            </label>
            <select
              id="activity"
              value={input.activity}
              onChange={(event) => update({ activity: event.target.value as ActivityId })}
              className={cn(inputClass, "text-base")}
            >
              {ACTIVITY_LEVELS.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="submit"
            className="display inline-flex min-h-12 items-center bg-surface-dark px-7 text-lg tracking-[0.04em] text-on-dark transition-transform duration-200 ease-snap active:scale-[0.98]"
          >
            Calculate
          </button>
          <p id={`${uid}-privacy`} className="text-sm text-muted-on-light">
            Worked out in your browser. Nothing you enter is stored or sent.
          </p>
        </div>
      </form>

      <div aria-live="polite" className="mt-10">
        {result ? (
          <div data-surface="dark" className="grid gap-px bg-panel text-on-dark md:grid-cols-2">
            <section aria-labelledby={`${uid}-bmi`} className="bg-surface-dark p-6 md:p-8">
              <h3 id={`${uid}-bmi`} className="text-meta font-semibold text-fg-muted uppercase">
                Body mass index
              </h3>
              <p className="mt-3">
                <span className="display tnum text-[clamp(3.5rem,8vw,5.5rem)] leading-none">{result.bmi.toFixed(1)}</span>
                <span className="sr-only">. </span>
                <span className="mt-2 block text-lg">{result.band.label} category</span>
              </p>

              <div aria-hidden="true" className="mt-6">
                <div className="relative flex h-3">
                  {BMI_BANDS.map((band) => {
                    const from = Math.max(band.from, SCALE_MIN);
                    const to = Math.min(band.to, SCALE_MAX);
                    return (
                      <span
                        key={band.id}
                        className={cn("h-full border-r border-surface-dark", band.id === result.band.id ? "bg-surface-light" : "bg-panel")}
                        style={{ width: `${((to - from) / (SCALE_MAX - SCALE_MIN)) * 100}%` }}
                      />
                    );
                  })}
                  <span
                    className="absolute -top-1.5 h-6 w-1 -translate-x-1/2 bg-accent"
                    style={{ left: `${markerPercent}%` }}
                  />
                </div>
                <div className="tnum text-meta relative mt-2 h-4 text-fg-muted">
                  {[18.5, 25, 30].map((tick) => (
                    <span key={tick} className="absolute -translate-x-1/2" style={{ left: `${((tick - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100}%` }}>
                      {tick}
                    </span>
                  ))}
                </div>
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {BMI_BANDS.map((band) => (
                  <div key={band.id} className={band.id === result.band.id ? "text-fg" : "text-fg-muted"}>
                    <dt className="font-medium">{band.label}</dt>
                    <dd className="tnum">
                      {band.from === 0 ? "Below 18.5" : band.to === Infinity ? "30 and over" : `${band.from} to ${band.to - 0.1}`}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 text-sm text-fg-muted">BMI is a rough screening number. It does not tell muscle from fat.</p>
            </section>

            <section aria-labelledby={`${uid}-kcal`} className="bg-surface-dark p-6 md:p-8">
              <h3 id={`${uid}-kcal`} className="text-meta font-semibold text-fg-muted uppercase">
                Daily calories
              </h3>
              <p className="mt-3">
                <span className="text-lg">About </span>
                <span className="display tnum text-[clamp(3.5rem,8vw,5.5rem)] leading-none">{formatCalories(result.calories)}</span>
                <span className="text-lg"> kcal a day</span>
              </p>
              <p className="mt-4 text-fg-muted">
                An estimate of the energy your body uses in a day at this activity level (Mifflin-St Jeor). Resting rate about{" "}
                <span className="tnum">{formatCalories(result.bmr)}</span> kcal.
              </p>
              <a
                {...inPageLink(dietUrl())}
                className="group mt-4 inline-flex min-h-11 items-center gap-2 font-semibold tracking-wide text-accent uppercase underline-offset-4 can-hover:hover:underline"
              >
                See sample meal ideas
                <ArrowRight aria-hidden="true" className="size-5 transition-transform duration-200 ease-snap group-hover:translate-x-1" />
              </a>
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
