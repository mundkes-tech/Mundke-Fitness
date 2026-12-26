import type { Metadata } from "next";
import { MaskHeadline } from "@/components/motion/MaskHeadline";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Grid } from "@/components/ui/Grid";
import { Section } from "@/components/ui/Section";
import { MinimalHeader } from "@/components/layout/MinimalHeader";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <>
    <MinimalHeader />
    <main id="main" tabIndex={-1}>
    <Section variant="dark" className="flex min-h-[85svh] flex-col justify-end pt-[calc(var(--nav-h)+64px)]">
      <Container>
        <p aria-hidden="true" className="display text-outline tnum text-[clamp(8rem,34vw,30rem)] leading-[0.78]">
          404
        </p>
        <Grid className="mt-10 items-end">
          <MaskHeadline as="h1" lines={["This page", "is not here"]} className="display text-title col-span-12 md:col-span-7" />
          <Reveal className="col-span-12 md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9" delay={0.2}>
            <p className="text-fg-muted">The link may be old or mistyped. Head back to the main page.</p>
            <Button href="/" className="mt-6">
              Back to home
            </Button>
          </Reveal>
        </Grid>
      </Container>
    </Section>
    </main>
    </>
  );
}
