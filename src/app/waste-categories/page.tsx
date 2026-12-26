import type { Metadata } from "next";

import PublicLayout from "@/components/layout/public-layout";
import PageBanner from "@/components/shared/page-banner";
import CategoryDirectory from "@/components/categories/category-directory";

export const metadata: Metadata = {
  title: "Waste Categories | EcoLoop",
  description: "Explore recyclable materials, collection rates and accepted waste categories."
};

export default function WasteCategoriesPage() {
  return (
    <PublicLayout>

      <PageBanner
        breadcrumb="Categories"
        eyebrow="Know your materials"
        title="Every material has a future."
        description="Explore accepted waste categories, collection rates and material-specific pickup options."
        image="/images/recycling/awareness.webp"
      />

      <section className="eco-directory pro-section bg-white">

        <CategoryDirectory/>

      </section>

    </PublicLayout>
  );
}
