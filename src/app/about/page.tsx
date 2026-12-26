import type { Metadata } from "next";
import Image from "next/image";

import {
  Leaf, Recycle, ShieldCheck, Users, Target, Globe
} from "lucide-react";

import PublicLayout from "@/components/layout/public-layout";
import PageBanner from "@/components/shared/page-banner";
import PremiumButton from "@/components/design/premium-button";
import { ProReveal } from "@/components/design/pro-motion";

export const metadata: Metadata = {
  title: "About Us | EcoLoop",
  description: "Discover EcoLoop's approach to responsible waste collection and recycling."
};

const values = [
  { icon: Leaf, title: "Sustainability", text: "Responsible choices for a cleaner environment." },
  { icon: ShieldCheck, title: "Transparency", text: "Clear processes and weight-based collection fees." },
  { icon: Users, title: "Community", text: "Making waste management accessible and convenient." },
  { icon: Recycle, title: "Circular thinking", text: "Keeping useful materials in circulation." }
];

export default function AboutPage() {
  return (
    <PublicLayout>

      <PageBanner
        breadcrumb="About Us"
        eyebrow="Our purpose"
        title="Building a better tomorrow."
        description="EcoLoop connects everyday waste collection with responsible recycling and material recovery."
      />

      <section className="pro-section bg-white">

        <div className="pro-container grid items-center gap-12 lg:grid-cols-2">

          <ProReveal>

            <div className="pro-image aspect-[4/3]">

              <Image
                src="/images/recycling/awareness.webp"
                alt="Responsible waste separation"
                fill
                sizes="(max-width:1024px) 100vw, 50vw"
                className="object-cover"
              />

            </div>

          </ProReveal>

          <ProReveal delay={.15}>

            <p className="pro-eyebrow text-[#28724d]">
              Our story
            </p>

            <h2 className="pro-heading mt-5">
              A smarter relationship with waste.
            </h2>

            <p className="pro-description mt-6">
              Waste management should be simple, accessible
              and transparent. EcoLoop brings customers,
              collection operators and recycling processes
              together through one digital platform.
            </p>

            <p className="pro-description mt-4">
              Our goal is to make responsible collection
              a natural part of everyday life.
            </p>

          </ProReveal>

        </div>

      </section>

      <section className="bg-[#f1f3ed] py-20">

        <div className="pro-container grid gap-6 md:grid-cols-2">

          <ProReveal>

            <article className="h-full rounded-3xl bg-[#123b2b] p-9 text-white md:p-12">

              <Target size={42} className="text-[#c4ee91]"/>

              <h2 className="mt-8 text-4xl font-semibold">
                Our mission.
              </h2>

              <p className="mt-5 leading-8 text-white/75">
                Make responsible waste collection convenient
                through technology, transparency and
                sustainable practices.
              </p>

            </article>

          </ProReveal>

          <ProReveal delay={.15}>

            <article className="h-full rounded-3xl bg-[#c4ee91] p-9 text-[#123b2b] md:p-12">

              <Globe size={42}/>

              <h2 className="mt-8 text-4xl font-semibold">
                Our vision.
              </h2>

              <p className="mt-5 leading-8">
                A future where valuable materials remain
                in circulation and communities participate
                in responsible waste management.
              </p>

            </article>

          </ProReveal>

        </div>

      </section>

      <section className="pro-section bg-white">

        <div className="pro-container">

          <ProReveal>

            <p className="pro-eyebrow text-[#28724d]">
              What we believe
            </p>

            <h2 className="pro-heading mt-4">
              Values that guide us.
            </h2>

          </ProReveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {values.map(({ icon: Icon, title, text }, i) => (

              <ProReveal key={title} delay={i * .1}>

                <article className="pro-card h-full p-7">

                  <Icon size={32} className="text-[#28724d]"/>

                  <h3 className="mt-6 text-xl font-semibold">
                    {title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#64736b]">
                    {text}
                  </p>

                </article>

              </ProReveal>

            ))}

          </div>

          <div className="mt-12">
            <PremiumButton href="/register">
              Join the movement
            </PremiumButton>
          </div>

        </div>

      </section>

    </PublicLayout>
  );
}
