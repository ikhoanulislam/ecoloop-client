import type { Metadata } from "next";

import PublicLayout from "@/components/layout/public-layout";
import PageBanner from "@/components/shared/page-banner";
import WasteCategories from "@/components/home/waste-categories";
import WhyChooseUs from "@/components/home/why-choose-us";
import HowItWorks from "@/components/home/how-it-works";
import EnvironmentalImpact from "@/components/home/environmental-impact";

export const metadata: Metadata = {
  title: "Services | EcoLoop",
  description: "Explore responsible waste collection and recycling services."
};

export default function ServicesPage() {
  return (
    <PublicLayout>

      <PageBanner
        breadcrumb="Services"
        eyebrow="Responsible collection"
        title="Less waste. More possibilities."
        description="Discover convenient collection services for everyday recyclable materials."
        image="/images/hero/hero.webp"
      />

      <WasteCategories/>
      <HowItWorks/>
      <WhyChooseUs/>
      <EnvironmentalImpact/>

    </PublicLayout>
  );
}
