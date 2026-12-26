"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { submitTrialEnquiry, submitTrialForm } from "@/lib/enquiry-actions";
import {
  addDays,
  EXPERIENCE,
  GOALS,
  LIMITS,
  optionLabel,
  PREFERRED_TIMES,
  type TrialFormState,
  type TrialValues,
} from "@/lib/enquiry-fields";
import { gym } from "@/lib/gym";
import { singleParam } from "@/lib/hash";
import { PRIVACY_ID } from "@/lib/sections";
import { useHashTarget } from "@/lib/use-hash-target";
import { DIET_TYPE_LABELS, DIET_TYPES, type DietType } from "@/lib/enums";
import { gymDate, REFERRAL_OFFER_ID } from "@/lib/offers";
import { useCurrentMinute } from "@/lib/use-gym-time";
import { useActiveOffers } from "@/lib/use-offers";
import { CheckboxField, Honeypot, SelectField, TextAreaField, TextField } from "./fields";
import { ErrorCount, FormProblemAlert, FormSwap, SubmitButton, SuccessPanel } from "./FormParts";
import { useEnquiryForm } from "./use-enquiry-form";

type Choice = { slug: string; name: string };

type RulesModule = typeof import("@/lib/enquiry-schemas");
let rulesPromise: Promise<RulesModule> | null = null;
/** One shared load of the validation rules (zod), kept out of the page bundle. */
function loadRules() {
  rulesPromise ??= import("@/lib/enquiry-schemas");
  return rulesPromise;
}

/** Runs once: when the browser is idle, or on the first focus or tap in the trial form. */
function whenIdle(run: () => void) {
  let ran = false;
  const once = () => {
    if (ran) return;
    ran = true;
    run();
  };
  const form = document.getElementById("trial");
  form?.addEventListener("focusin", once, { once: true });
  form?.addEventListener("pointerdown", once, { once: true });
  // Safari has no requestIdleCallback: a short timer instead.
  const hasIdle = typeof window.requestIdleCallback === "function";
  const idle = hasIdle ? window.requestIdleCallback(once, { timeout: 4000 }) : setTimeout(once, 2500);
  return () => {
    form?.removeEventListener("focusin", once);
    form?.removeEventListener("pointerdown", once);
    if (hasIdle) window.cancelIdleCallback(idle as number);
    else clearTimeout(idle);
  };
}

type TrialFormProps = {
  programmes: Choice[];
  plans: Choice[];
};

const DIET_OPTIONS = DIET_TYPES.map((value) => ({ value, label: DIET_TYPE_LABELS[value] }));

function Legend({ children }: { children: string }) {
  return (
    <legend className="text-meta mb-5 flex items-center gap-3 font-semibold text-fg-muted uppercase">
      <span aria-hidden="true" className="h-px w-6 bg-accent" />
      {children}
    </legend>
  );
}

/** "2026-12-28" -> "Mon, 28 Dec 2026" */
function formatDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, day)),
  );
}

/**
 * The free-trial form (#trial). Progressive enhancement:
 * - with JavaScript, fields are checked as the visitor goes and the form is
 *   sent with the server action, keeping every value on a problem;
 * - without JavaScript, the browser posts the same form to the same checks
 *   (submitTrialForm through useActionState) and the page comes back with the
 *   errors, the problem or the success panel.
 * Hints from links (#trial?plan=&programme=&diet=1&type=) fill the matching
 * fields only when the value is in the lists from the database or the diet
 * types, appears exactly once, and (for diet) while the service is on.
 * No health data is asked, ever.
 */
export function TrialForm({ programmes, plans }: TrialFormProps) {
  // The diet questions exist only while the owner offers diet guidance (lib/gym.ts).
  const dietOn = gym.diet.consultation.enabled;
  const minute = useCurrentMinute();
  // Today in Asia/Kolkata, known only after mount; date bounds are checked from then on.
  const today = minute === null ? null : gymDate(new Date(minute * 60_000));
  const offers = useActiveOffers();
  const referralActive = offers.some((offer) => offer.id === REFERRAL_OFFER_ID);
  // The zod rules load when the browser is idle (or on the first focus in the
  // form), not with the page. Until then nothing is checked in the browser; a
  // submit in that moment is still checked by the server action.
  const [rules, setRules] = useState<RulesModule | null>(null);
  useEffect(() => {
    let alive = true;
    const unwatch = whenIdle(() => {
      loadRules().then((module) => alive && setRules(module), () => {});
    });
    return () => {
      alive = false;
      unwatch();
    };
  }, []);
  const schema = useMemo(() => (rules ? rules.trialSchema(today) : null), [rules, today]);
  const [sent, formAction] = useActionState<TrialFormState, FormData>(submitTrialForm, null, "/#trial");
  const sentResult = sent?.result;

  const {
    values,
    errors,
    errorCount,
    setValue,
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
    applyHints,
  } = useEnquiryForm<TrialValues>({
    initial: sent?.values ?? {
      name: "",
      phone: "",
      email: "",
      ageConfirmed: false,
      goal: "",
      experience: "",
      programme: "",
      plan: "",
      preferredTime: "",
      preferredDate: "",
      referredBy: "",
      dietInterest: false,
      dietType: "",
      message: "",
    },
    initialErrors: sentResult && !sentResult.ok && sentResult.reason === "invalid" ? sentResult.errors : {},
    initialProblem: sentResult && !sentResult.ok && sentResult.reason !== "invalid" ? sentResult.reason : null,
    initialDone: sentResult?.ok && sent ? { firstName: sentResult.firstName, values: sent.values } : null,
    validate: (values) => {
      if (!schema || !rules) return {};
      const result = schema.safeParse(values);
      return result.success ? {} : rules.toFieldErrors(result.error);
    },
    submit: (payload) =>
      submitTrialEnquiry({
        ...payload,
        referredBy: referralActive ? payload.referredBy : "",
        dietInterest: dietOn && payload.dietInterest,
        dietType: dietOn ? payload.dietType : "",
      }),
  });

  // Link hints, checked here against the real lists. Unknown, repeated or malformed values are ignored.
  useHashTarget("trial", (params) => {
    const hints: Partial<TrialValues> = {};
    const programme = singleParam(params, "programme");
    if (programme && programmes.some((item) => item.slug === programme)) hints.programme = programme;
    const plan = singleParam(params, "plan");
    if (plan && plans.some((item) => item.slug === plan)) hints.plan = plan;
    if (dietOn) {
      if (singleParam(params, "diet") === "1") hints.dietInterest = true;
      const type = singleParam(params, "type");
      const dietType = DIET_TYPES.find((value) => value === type);
      if (dietType) hints.dietType = dietType;
    }
    if (Object.keys(hints).length > 0) applyHints(hints);
  });

  const text = (name: keyof TrialValues) => ({
    value: values[name] as string,
    disabled: pending,
    onChange: (event: { target: { value: string } }) => setValue(name, event.target.value),
    onBlur: () => onBlur(name),
    error: errors[name],
  });

  const chosen = done?.values;
  const summary = chosen
    ? [
        { label: "Goal", value: optionLabel(GOALS, chosen.goal) },
        { label: "Experience", value: optionLabel(EXPERIENCE, chosen.experience) },
        { label: "Programme", value: programmes.find((item) => item.slug === chosen.programme)?.name ?? "" },
        { label: "Plan", value: plans.find((item) => item.slug === chosen.plan)?.name ?? "" },
        { label: "Preferred time", value: optionLabel(PREFERRED_TIMES, chosen.preferredTime) },
        { label: "Preferred date", value: chosen.preferredDate ? formatDate(chosen.preferredDate) : "" },
        { label: "Diet guidance", value: chosen.dietInterest ? "Interested" : "" },
        { label: "Food preference", value: chosen.dietType ? DIET_TYPE_LABELS[chosen.dietType as DietType] : "" },
      ].filter((row) => row.value)
    : [];

  return (
    <FormSwap
      done={Boolean(done)}
      lockedHeight={lockedHeight}
      success={
        done ? (
          <SuccessPanel
            firstName={done.firstName}
            summary={summary}
            whatsappMessage={`Hi, I just asked for a free trial on the ${gym.name} website. My name is ${done.values.name}.`}
          />
        ) : null
      }
      form={
        <form ref={formRef} action={formAction} onSubmit={onSubmit} noValidate aria-labelledby="trial-form-heading" className="relative">
          <h3 id="trial-form-heading" className="display text-[clamp(2.25rem,4vw,3.25rem)] leading-[0.92]">
            Your details
          </h3>
          <p className="mt-3 text-fg-muted">Every field is needed unless it says optional.</p>

          <fieldset className="mt-10" disabled={pending}>
            <Legend>About you</Legend>
            <div className="grid gap-6">
              <TextField id="name" label="Name" type="text" autoComplete="name" maxLength={LIMITS.name + 20} {...text("name")} />
              <TextField
                id="phone"
                label="Phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                prefix="+91"
                hint="10-digit mobile number. We call you on this number."
                maxLength={16}
                {...text("phone")}
              />
              <TextField id="email" label="Email" optional type="email" autoComplete="email" maxLength={LIMITS.email + 20} {...text("email")} />
              <CheckboxField
                id="ageConfirmed"
                label="I am 18 or older, or a parent or guardian is filling this in."
                checked={values.ageConfirmed}
                error={errors.ageConfirmed}
                disabled={pending}
                onChange={(checked) => setValue("ageConfirmed", checked)}
              />
            </div>
          </fieldset>

          <fieldset className="mt-12" disabled={pending}>
            <Legend>Your training</Legend>
            <div className="grid gap-6 md:grid-cols-2">
              <SelectField id="goal" label="Goal" placeholder="Choose a goal" options={GOALS} {...text("goal")} />
              <SelectField id="experience" label="Experience" placeholder="Choose one" options={EXPERIENCE} {...text("experience")} />
              {programmes.length > 0 ? (
                <SelectField
                  id="programme"
                  label="Programme of interest"
                  optional
                  placeholder="No preference"
                  options={programmes.map((item) => ({ value: item.slug, label: item.name }))}
                  {...text("programme")}
                />
              ) : null}
              {plans.length > 0 ? (
                <SelectField
                  id="plan"
                  label="Plan of interest"
                  optional
                  placeholder="Not sure yet"
                  options={plans.map((item) => ({ value: item.slug, label: item.name }))}
                  {...text("plan")}
                />
              ) : null}
            </div>
          </fieldset>

          <fieldset className="mt-12" disabled={pending}>
            <Legend>When suits you</Legend>
            <div className="grid gap-6 md:grid-cols-2">
              <SelectField id="preferredTime" label="Preferred time" placeholder="Choose a time" options={PREFERRED_TIMES} {...text("preferredTime")} />
              <TextField
                id="preferredDate"
                label="Preferred date"
                optional
                type="date"
                min={today ?? undefined}
                max={today ? addDays(today, LIMITS.dateWindowDays) : undefined}
                hint={`Within the next ${LIMITS.dateWindowDays} days. We confirm the time when we call.`}
                {...text("preferredDate")}
              />
            </div>
          </fieldset>

          {dietOn ? (
            <fieldset className="mt-12" disabled={pending}>
              <Legend>Diet guidance</Legend>
              <p className="-mt-2 mb-5 text-sm text-fg-muted">
                Both optional. {gym.diet.consultation.isSample ? "Diet guidance is a sample service on this demo site. " : ""}We
                only ask what you eat, never about health.
              </p>
              <div className="grid gap-6 md:grid-cols-2 md:items-end">
                <CheckboxField
                  id="dietInterest"
                  label={
                    <>
                      Interested in diet guidance <span className="text-meta text-fg-muted uppercase">Optional</span>
                    </>
                  }
                  checked={values.dietInterest}
                  error={errors.dietInterest}
                  disabled={pending}
                  onChange={(checked) => setValue("dietInterest", checked)}
                />
                <SelectField
                  id="dietType"
                  label="Food preference"
                  optional
                  placeholder="Not saying"
                  options={DIET_OPTIONS}
                  {...text("dietType")}
                />
              </div>
            </fieldset>
          ) : null}

          <fieldset className="mt-12" disabled={pending}>
            <Legend>Anything else</Legend>
            <div className="grid gap-6">
              {referralActive ? (
                <TextField
                  id="referredBy"
                  label="Referred by"
                  optional
                  type="text"
                  autoComplete="off"
                  hint="The name of the member who told you about us."
                  maxLength={LIMITS.referredBy}
                  {...text("referredBy")}
                />
              ) : null}
              <TextAreaField
                id="message"
                label="Message"
                optional
                maxChars={LIMITS.trialMessage}
                {...text("message")}
                value={values.message}
              />
            </div>
          </fieldset>

          <Honeypot value={trap} onChange={setTrap} />

          <div className="mt-10 space-y-3 border-t border-rule pt-6 text-sm text-fg-muted">
            <p className="font-medium text-fg">Tell us about injuries or health conditions when we call.</p>
            <p>{gym.healthNote}</p>
            <p>
              We use these details only to arrange your trial.{" "}
              <a href={`#${PRIVACY_ID}`} className="inline-flex min-h-11 items-center text-fg underline underline-offset-4">
                How we handle your details
              </a>
            </p>
          </div>

          <div className="mt-6 space-y-6">
            <FormProblemAlert problem={problem} problemRef={problemRef} />
            <SubmitButton pending={pending}>Book my free trial</SubmitButton>
          </div>
          <ErrorCount count={errorCount} />
        </form>
      }
    />
  );
}
