import type { Metadata } from "next";
import { AboutSection } from "@/components/home/AboutSection";
import { CalculatorSection } from "@/components/home/CalculatorSection";
import { ContactSection } from "@/components/home/ContactSection";
import { DietSection } from "@/components/home/DietSection";
import { FacilitiesStrip } from "@/components/home/FacilitiesStrip";
import { FaqSection } from "@/components/home/FaqSection";
import { Hero } from "@/components/home/Hero";
import { PlansSection } from "@/components/home/PlansSection";
import { ProgrammesSection } from "@/components/home/ProgrammesSection";
import { ReferSection } from "@/components/home/ReferSection";
import { TrainersSection } from "@/components/home/TrainersSection";
import { TrialSection } from "@/components/home/TrialSection";
import { Footer } from "@/components/layout/Footer";
import { Dock } from "@/components/onepage/Dock";
import { DotRail } from "@/components/onepage/DotRail";
import { HashNav } from "@/components/onepage/HashNav";
import { PrivacyPanel } from "@/components/onepage/PrivacyPanel";
import { TopBar } from "@/components/onepage/TopBar";
import { FinalCta } from "@/components/shared/FinalCta";
import { OffersSection } from "@/components/shared/OffersSection";
import { PlanFinderSection } from "@/components/shared/PlanFinderSection";
import { TrialSteps } from "@/components/shared/TrialSteps";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/seo";
import { healthClubJsonLd, jsonLdScript, webSiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

/*
 * The whole site is this one page. Section order and ids live in
 * lib/sections.ts (dot rail and dock labels). Sections that read the database
 * are prerendered with their data (lib/data.ts), so the whole page is in the
 * HTML and works without JavaScript; with no data they show a quiet message
 * and get no dot or dock item. Offer-driven sections (offers, refer a friend) read
 * lib/gym.ts and are left out when no offer is active; facilities and
 * trainers appear only with real records.
 * Old pages (/programmes, /plans, /diet, /trial, /contact, /about, /privacy)
 * redirect here with 308 (next.config.ts).
 */
export default function HomePage() {
  return (
    <>
      <TopBar />
      <DotRail />
      <HashNav />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript([healthClubJsonLd(), webSiteJsonLd()]) }} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <OffersSection />
        <ProgrammesSection />
        <PlanFinderSection />
        <PlansSection />
        <ReferSection />
        <CalculatorSection />
        <DietSection />
        <AboutSection />
        <FacilitiesStrip />
        <TrainersSection />
        <TrialSteps />
        <TrialSection />
        <FaqSection />
        <ContactSection />
        <FinalCta whatsappMessage="Hi, I'd like to know more about the gym." />
      </main>
      <Footer />
      <PrivacyPanel />
      <Dock />
    </>
  );
}
