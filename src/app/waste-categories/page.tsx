import type { Metadata } from "next";

import PublicLayout from "@/components/layout/public-layout";
import PageBanner from "@/components/shared/page-banner";
import CategoryDirectory from "@/components/categories/category-directory";

export const metadata: Metadata = {
  title: "Waste Categories | EcoLoop",
  description: "Explore recyclable materials and collection pricing."
};

export default function WasteCategoriesPage() {
  return (
    <PublicLayout>

      <PageBanner
        breadcrumb="Waste Categories"
        eyebrow="Material recovery"
        title="Every material has a future."
        description="Explore recyclable waste categories, collection rates and responsible disposal options."
        image="/images/recycling/awareness.webp"
      />

      <div className="eco-directory">
        <CategoryDirectory />
      </div>

    </PublicLayout>
  );
}
