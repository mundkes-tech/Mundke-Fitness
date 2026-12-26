import { ChevronDown } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { FeatureTable } from "@/components/plans/FeatureTable";
import { EmptySection } from "@/components/shared/EmptySection";
import { PlanOfferBadge } from "@/components/shared/PlanOfferBadge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { cn } from "@/lib/cn";
import { getPlans } from "@/lib/data";
import { billingLabels, formatPrice, perMonth } from "@/lib/format";
import { inPageLink } from "@/lib/hash";
import { jsonLdScript, plansJsonLd } from "@/lib/seo";
import { trialUrl } from "@/lib/trial";

const LINES = ["Pick a plan", "that fits"];

/**
 * #plans as a bold price table: one ruled row per plan with the name, a huge
 * price in a green gradient, the billing and per-month figure and a trial
 * button (#trial?plan=<slug>); the "Most chosen" row is a saffron slab. Below
 * it, "What each plan includes" opens the feature table on a green panel.
 * Prices are samples while gym.demoNotice is set, and structured data for
 * prices is only published for real ones.
 */
export async function PlansSection() {
  const plans = await getPlans();
  if (plans.length === 0) return <EmptySection id="plans" label="Plans" lines={LINES} variant="light" />;
  const anySample = plans.some((plan) => plan.isSample);
  const structuredData = plansJsonLd(plans);

  return (
    <Section variant="light" id="plans" labelledBy="plans-heading">
      {structuredData ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(structuredData) }} />
      ) : null}
      <Container>
        <div className="grid-12 mb-12 gap-y-8 md:mb-16">
          <SectionIntro
            id="plans-heading"
            label="Plans"
            lines={LINES}
            tag={anySample ? "Sample plans" : undefined}
            className="col-span-12 md:col-span-7"
          />
          <div className="col-span-12 self-end text-fg-muted md:col-span-4 md:col-start-9">
            {anySample ? <p>These prices are samples for this demo site, not real offers.</p> : null}
            <p className={anySample ? "mt-3" : undefined}>Start with a free trial. We go through plans when we call.</p>
          </div>
        </div>

        <ol className="border-t-2 border-fg">
          {plans.map((plan, index) => {
            const monthly = perMonth(plan.price, plan.billingPeriod);
            return (
              <li
                key={plan.id}
                // The popular row is a saffron slab: ink text only (data-surface="accent").
                data-surface={plan.isPopular ? "accent" : undefined}
                className={cn("relative border-b border-rule", plan.isPopular && "wash-saffron rounded-2xl text-on-accent")}
              >
                <Reveal
                  delay={index * 0.06}
                  className="grid grid-cols-[2.5rem_1fr] items-center gap-x-4 gap-y-4 py-8 pl-4 md:grid-cols-[3rem_1.2fr_1.4fr_1fr_auto] md:gap-x-(--gutter) md:pr-6 md:pl-8"
                >
                  <span aria-hidden="true" className="tnum text-meta self-start pt-2 text-fg-muted md:self-center md:pt-0">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="display text-4xl leading-none md:text-5xl">{plan.name}</h3>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {plan.isPopular ? (
                        <span className="text-meta bg-surface-dark px-2 py-1 font-semibold text-on-dark uppercase">Most chosen</span>
                      ) : null}
                      <PlanOfferBadge planSlug={plan.slug} />
                    </div>
                  </div>
                  <p className="col-start-2 md:col-start-auto">
                    <span className={cn("display tnum block text-[clamp(3.75rem,7vw,7.5rem)] leading-[0.85]", !plan.isPopular && "numeral-gradient-green")}>{formatPrice(plan.price)}</span>
                  </p>
                  <p className="col-start-2 text-fg-muted md:col-start-auto">
                    <span className="block text-fg">{billingLabels[plan.billingPeriod]}</span>
                    {monthly && plan.billingPeriod !== "month" ? <span className="tnum block">About {formatPrice(monthly)} a month</span> : null}
                    {plan.isSample ? <span className="block">Sample price</span> : null}
                  </p>
                  <div className="col-start-2 md:col-start-auto">
                    <Button {...inPageLink(trialUrl({ plan: plan.slug }))} variant={plan.isPopular ? "dark" : "outline"} className="rounded-full">
                      Free trial<span className="sr-only">: {plan.name} plan</span>
                    </Button>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>

        <details data-surface="dark" className="feature-panel wash-green group mt-12 rounded-3xl text-on-dark">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 md:px-8">
            <span className="display text-2xl md:text-3xl">What each plan includes</span>
            <ChevronDown aria-hidden="true" className="size-6 shrink-0 text-accent transition-transform duration-200 ease-snap group-open:rotate-180" />
          </summary>
          <div className="px-5 pb-6 md:px-8 md:pb-8">
            <p className="mb-6 text-fg-muted">A tick means the feature is part of that plan.</p>
            <FeatureTable plans={plans} />
          </div>
        </details>
      </Container>
    </Section>
  );
}
