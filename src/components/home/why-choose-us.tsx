import Image from "next/image";
import Link from "next/link";
import {
  Truck,
  ClipboardList,
  CheckCircle2,
  Circle,
  Wallet,
  Sparkles,
  Recycle,
  ArrowUpRight
} from "lucide-react";

import { ProReveal } from "@/components/design/pro-motion";

export default function WhyChooseUs() {

  return (
    <section className="pro-section bg-[#f1f3ed]">

      <div className="pro-container">

        <ProReveal>

          <div className="mb-12 max-w-4xl">

            <p className="pro-eyebrow text-[#28724d]">
              Built around you
            </p>

            <h2 className="pro-heading mt-4 text-[#123b2b]">
              Better for you.
              <br/>
              Better for the planet.
            </h2>

            <p className="pro-description mt-5 max-w-xl">
              A connected waste management experience,
              designed to make responsible choices easier.
            </p>

          </div>

        </ProReveal>

        <div className="grid gap-5 lg:grid-cols-3">

          {/* COLLECTION */}

          <ProReveal className="lg:col-span-2">

            <article className="eco-bento-photo group relative isolate min-h-[420px] overflow-hidden rounded-[24px] bg-[#123b2b]">

              <Image
                src="/images/about/team.webp"
                alt="Team working with recyclable materials"
                fill
                sizes="(max-width:1024px) 100vw, 66vw"
                className="object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#09291f] via-[#09291f]/25 to-transparent"/>

              <div className="absolute bottom-0 left-0 right-0 p-8 text-white md:p-10">

                <Truck size={34} className="text-[#c4ee91]"/>

                <h3 className="mt-5 text-3xl font-semibold tracking-tight">
                  Doorstep collection.
                </h3>

                <p className="mt-3 max-w-md text-sm leading-7 text-white/80">
                  Request a convenient pickup and let
                  the collection team handle the next step.
                </p>

                <Link
                  href="/dashboard/request-pickup"
                  className="mt-6 inline-flex items-center gap-3 font-semibold text-[#c4ee91]"
                >
                  Request a pickup
                  <ArrowUpRight size={18}/>
                </Link>

              </div>

            </article>

          </ProReveal>

          {/* TRACKING */}

          <ProReveal delay={.1}>

            <article className="eco-bento-card flex h-full min-h-[420px] flex-col rounded-[24px] bg-[#c4ee91] p-8 text-[#123b2b]">

              <ClipboardList size={34}/>

              <h3 className="mt-5 text-3xl font-semibold tracking-tight">
                Track every step.
              </h3>

              <p className="mt-3 text-sm leading-7">
                Follow your pickup from request to completion.
              </p>

              <div className="mt-auto rounded-2xl bg-white/75 p-5">

                <p className="mb-5 text-[10px] font-semibold uppercase tracking-widest">
                  Example collection journey
                </p>

                {[
                  "Request submitted",
                  "Request approved",
                  "Collection scheduled"
                ].map((status, i) => (

                  <div
                    key={status}
                    className="flex items-center gap-3 py-3 text-sm"
                  >

                    {i < 2
                      ? <CheckCircle2 size={20} className="text-[#28724d]"/>
                      : <Circle size={20} className="text-[#64736b]"/>
                    }

                    {status}

                  </div>

                ))}

              </div>

            </article>

          </ProReveal>

          {/* PAYMENT */}

          <ProReveal delay={.1}>

            <article className="eco-bento-card flex h-full min-h-[310px] flex-col rounded-[24px] bg-[#123b2b] p-8 text-white">

              <Wallet size={34} className="text-[#c4ee91]"/>

              <h3 className="mt-6 text-2xl font-semibold">
                Transparent payments.
              </h3>

              <p className="mt-3 text-sm leading-7 text-white/75">
                Your final collection fee is calculated
                using actual collected weight.
              </p>

              <div className="mt-auto rounded-xl border border-white/15 bg-white/5 p-4">

                <p className="text-xs text-white/60">
                  Collection fee
                </p>

                <p className="mt-2 font-semibold text-[#c4ee91]">
                  Actual weight x Category rate
                </p>

              </div>

            </article>

          </ProReveal>

          {/* AI */}

          <ProReveal delay={.2}>

            <article className="eco-bento-card flex h-full min-h-[310px] flex-col rounded-[24px] border border-[#123b2b]/10 bg-white p-8 text-[#123b2b]">

              <Sparkles size={34} className="text-[#28724d]"/>

              <h3 className="mt-6 text-2xl font-semibold">
                Meet EcoAI.
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#64736b]">
                Discover practical recycling guidance
                and sustainable everyday habits.
              </p>

              <div className="mt-auto rounded-xl bg-[#f1f3ed] p-4">

                <p className="text-xs font-semibold text-[#28724d]">
                  Try asking
                </p>

                <p className="mt-2 text-sm">
                  How should I prepare plastic bottles for recycling?
                </p>

              </div>

            </article>

          </ProReveal>

          {/* RECYCLING */}

          <ProReveal delay={.3}>

            <article className="eco-bento-card flex h-full min-h-[310px] flex-col rounded-[24px] bg-[#dce9d6] p-8 text-[#123b2b]">

              <Recycle size={34}/>

              <h3 className="mt-6 text-2xl font-semibold">
                A circular future.
              </h3>

              <p className="mt-3 text-sm leading-7">
                Recover useful materials and reduce
                unnecessary waste through responsible recycling.
              </p>

              <div className="mt-auto flex flex-wrap gap-2">

                {["Recover", "Reuse", "Recycle"].map(item => (

                  <span
                    key={item}
                    className="rounded-full border border-[#123b2b]/15 bg-white/50 px-3 py-2 text-xs font-medium"
                  >
                    {item}
                  </span>

                ))}

              </div>

            </article>

          </ProReveal>

        </div>

      </div>

    </section>
  );
}
