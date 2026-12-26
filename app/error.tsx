"use client";

import { useEffect } from "react";
import { MaskHeadline } from "@/components/motion/MaskHeadline";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Grid } from "@/components/ui/Grid";
import { Section } from "@/components/ui/Section";
import { MinimalHeader } from "@/components/layout/MinimalHeader";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
    <MinimalHeader />
    <main id="main" tabIndex={-1}>
    <Section variant="dark" className="flex min-h-[85svh] flex-col justify-end pt-[calc(var(--nav-h)+64px)]">
      <Container>
        <p aria-hidden="true" className="display text-outline text-[clamp(6rem,24vw,22rem)] leading-[0.78]">
          Error
        </p>
        <Grid className="mt-10 items-end">
          <MaskHeadline as="h1" lines={["Something broke", "on our side"]} className="display text-title col-span-12 md:col-span-7" />
          <div className="col-span-12 md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">
            <p className="text-fg-muted">Try again, or come back in a few minutes.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={retry} arrow={false}>
                Try again
              </Button>
              <Button href="/" variant="outline">
                Home
              </Button>
            </div>
          </div>
        </Grid>
      </Container>
    </Section>
    </main>
    </>
  );
}
