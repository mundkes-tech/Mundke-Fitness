import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Plan } from "@/lib/data";
import { billingLabels, formatPrice } from "@/lib/format";
import { gym } from "@/lib/gym";

/** Every feature that appears in any plan, in first-seen order. */
export function featureUnion(plans: Plan[]): string[] {
  return [...new Set(plans.flatMap((plan) => plan.features))];
}

/**
 * "What each plan includes" (inside the plans section, on a green panel):
 * rows are the union of all plan features, columns are plans. A real <table> with a caption and scoped headers, so screen readers
 * announce "Feature, Plan: Included" for each cell. While diet guidance is on
 * (lib/gym.ts) a last row says to ask about it, for every plan. Sized to fit 320px of
 * content without scrolling sideways.
 */
export function FeatureTable({ plans }: { plans: Plan[] }) {
  const features = featureUnion(plans);
  if (features.length === 0) return null;
  const anySample = plans.some((plan) => plan.isSample);

  return (
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">
            Features included in each {anySample ? "sample " : ""}plan. Each row is a feature, each column a plan.
          </caption>
          <colgroup>
            <col />
            {plans.map((plan) => (
              <col key={plan.id} className="w-[20%] md:w-[18%]" />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b-2 border-on-dark">
              <th scope="col" className="text-meta pr-3 pb-4 align-bottom font-semibold text-fg-muted uppercase">
                Feature
              </th>
              {plans.map((plan) => (
                <th
                  key={plan.id}
                  scope="col"
                  className={cn("relative px-0.5 pt-4 pb-4 text-center align-bottom font-normal", plan.isPopular && "bg-surface-dark-alt/70")}
                >
                  {plan.isPopular ? <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-accent" /> : null}
                  <span className="display block text-[0.875rem] leading-tight tracking-[0.01em] min-[400px]:text-base sm:text-2xl">{plan.name}</span>
                  <span className="tnum mt-1 block text-[0.8125rem] leading-snug text-fg-muted sm:text-sm">
                    {formatPrice(plan.price)}
                    <span className="sr-only"> {billingLabels[plan.billingPeriod]}</span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {features.map((feature) => (
              <tr key={feature} className="border-b border-rule">
                <th scope="row" className="py-4 pr-3 align-middle font-normal break-words">
                  {feature}
                </th>
                {plans.map((plan) => {
                  const included = plan.features.includes(feature);
                  return (
                    <td key={plan.id} className={cn("px-1 py-4 text-center align-middle", plan.isPopular && "bg-surface-dark-alt/70")}>
                      {included ? (
                        <Check aria-hidden="true" className="mx-auto size-6 text-link" strokeWidth={2.5} />
                      ) : (
                        <Minus aria-hidden="true" className="mx-auto size-5 text-fg-muted" strokeWidth={2} />
                      )}
                      <span className="sr-only">{included ? "Included" : "Not included"}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
            {/* Owner switch in lib/gym.ts. Which plans include it is never invented: one cell across all plans. */}
            {gym.diet.consultation.enabled ? (
              <tr className="border-b border-rule">
                <th scope="row" className="py-4 pr-3 align-middle font-normal break-words">
                  {gym.diet.consultation.title}
                  {gym.diet.consultation.isSample ? <span className="text-fg-muted"> (sample service)</span> : null}
                </th>
                <td colSpan={plans.length} className="px-1 py-4 text-center align-middle text-fg-muted">
                  Ask when we call
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
  );
}
