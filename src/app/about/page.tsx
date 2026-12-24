import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight, Target, Globe2,
  Leaf, ShieldCheck, Recycle, Users
} from "lucide-react";

import PublicLayout from "@/components/layout/public-layout";
import PageBanner from "@/components/shared/page-banner";
import Reveal from "@/components/animations/reveal";

export const metadata: Metadata = {
  title: "About Us | EcoLoop",
  description: "Discover EcoLoop's mission for responsible waste management."
};

const values = [
  {
    icon: Leaf,
    title: "Sustainability",
    text: "Responsible decisions for a healthier environment."
  },
  {
    icon: ShieldCheck,
    title: "Transparency",
    text: "Clear pricing and accountable collection processes."
  },
  {
    icon: Recycle,
    title: "Circular Economy",
    text: "Recovering resources instead of wasting them."
  },
  {
    icon: Users,
    title: "Community",
    text: "Making responsible recycling accessible."
  }
];

export default function AboutPage() {
  return (
    <PublicLayout>

      <PageBanner
        breadcrumb="About Us"
        eyebrow="Who we are"
        title="A cleaner future starts with us."
        description="Connecting communities, technology and responsible waste management."
      />

      <Reveal>
        <section className="corp-container grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20">

          <div className="corp-image aspect-[4/5] rounded-sm">

            <Image
              src="/images/about/team.webp"
              alt="People sorting recyclable materials"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />

          </div>

          <div>

            <p className="corp-label text-[#28724d]">
              Our story
            </p>

            <h2 className="corp-heading mt-5 text-4xl md:text-5xl">
              Waste management.
              Reimagined.
            </h2>

            <p className="mt-6 leading-8 text-slate-600">
              EcoLoop is a digital platform designed to simplify
              waste collection and responsible recycling.
              We connect customers, collection operators and
              administrators through one coordinated system.
            </p>

            <div className="mt-8 space-y-7">

              <div className="flex gap-5 border-t pt-6">
                <Target size={30} className="shrink-0 text-green-800" />

                <div>
                  <h3 className="text-xl font-semibold">
                    Our Mission
                  </h3>

                  <p className="mt-2 leading-7 text-slate-600">
                    Make responsible waste collection simple,
                    transparent and accessible.
                  </p>
                </div>
              </div>

              <div className="flex gap-5 border-t pt-6">
                <Globe2 size={30} className="shrink-0 text-green-800" />

                <div>
                  <h3 className="text-xl font-semibold">
                    Our Vision
                  </h3>

                  <p className="mt-2 leading-7 text-slate-600">
                    Support cleaner communities and a future
                    where valuable materials are recovered.
                  </p>
                </div>
              </div>

            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="bg-[#f1f3ed] py-20">

          <div className="corp-container">

            <p className="corp-label text-[#28724d]">
              What we believe
            </p>

            <h2 className="corp-heading mt-5 text-4xl md:text-5xl">
              Principles that guide us.
            </h2>

            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">

              {values.map(({ icon: Icon, title, text }) => (

                <article key={title} className="border-t border-green-900/20 pt-7">

                  <Icon size={34} className="text-green-800" />

                  <h3 className="mt-6 text-xl font-semibold">
                    {title}
                  </h3>

                  <p className="mt-3 leading-7 text-slate-600">
                    {text}
                  </p>

                </article>

              ))}

            </div>
          </div>
        </section>
      </Reveal>

      <section className="bg-[#123b2b] py-20 text-white">

        <div className="corp-container flex flex-wrap items-center justify-between gap-8">

          <h2 className="corp-heading max-w-2xl text-4xl md:text-5xl">
            Be part of a cleaner tomorrow.
          </h2>

          <Link href="/register" className="corp-button corp-primary">
            Join EcoLoop
            <ArrowUpRight size={20} />
          </Link>

        </div>
      </section>

    </PublicLayout>
  );
}
