import type { ReactNode } from "react";
import PublicLayout from "@/components/layout/public-layout";
import PageBanner from "@/components/shared/page-banner";

export default function InformationPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <PublicLayout>
      <PageBanner
        breadcrumb={title}
        eyebrow="EcoLoop Information"
        title={title}
        description={description}
      />

      <section className="corp-container py-16 md:py-24">
        <div className="mx-auto max-w-3xl space-y-10 text-slate-600">
          {children}
        </div>
      </section>
    </PublicLayout>
  );
}
