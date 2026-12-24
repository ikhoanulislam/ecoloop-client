import type { Metadata } from "next";

import PublicLayout from "@/components/layout/public-layout";
import PageBanner from "@/components/shared/page-banner";
import WasteCategories from "@/components/home/waste-categories";
import HowItWorks from "@/components/home/how-it-works";
import WhyChooseUs from "@/components/home/why-choose-us";
import EnvironmentalImpact from "@/components/home/environmental-impact";
import Reveal from "@/components/animations/reveal";

export const metadata: Metadata = {
  title: "Our Services | EcoLoop",
  description: "Explore responsible waste collection and recycling services."
};

export default function ServicesPage() {
  return (
    <PublicLayout>

      <PageBanner
        breadcrumb="Services"
        eyebrow="What we do"
        title="Responsible waste. Real solutions."
        description="Convenient collection and responsible material recovery through one connected platform."
        image="/images/hero/hero.webp"
      />

      <Reveal>
        <WasteCategories />
      </Reveal>

      <Reveal>
        <HowItWorks />
      </Reveal>

      <Reveal>
        <WhyChooseUs />
      </Reveal>

      <EnvironmentalImpact />

    </PublicLayout>
  );
}
