import Link from "next/link";

import {
  Leaf,
  Recycle,
  Globe,
  ArrowUpRight
} from "lucide-react";

import CircularEconomy from "@/components/home/circular-economy";
import { ProReveal } from "@/components/design/pro-motion";

const benefits = [
  {
    icon: Leaf,
    title: "Less unnecessary waste",
    text: "Encourage responsible separation and collection."
  },
  {
    icon: Recycle,
    title: "More material recovery",
    text: "Give recyclable resources another useful life."
  },
  {
    icon: Globe,
    title: "Cleaner communities",
    text: "Support a more sustainable local environment."
  }
];

export default function EnvironmentalImpact() {

  return (
    <section className="pro-section bg-[#f1f3ed]">

      <div className="pro-container">

        <div className="grid items-center gap-16 lg:grid-cols-2">

          <ProReveal>

            <p className="pro-eyebrow text-[#28724d]">
              Designed for a circular future
            </p>

            <h2 className="pro-heading mt-5 text-[#123b2b]">
              Waste is not
              <br/>
              the end.
            </h2>

            <p className="pro-description mt-6 max-w-xl">
              The circular economy keeps valuable materials
              in use for longer. EcoLoop connects responsible
              collection with material recovery and recycling.
            </p>

            <Link
              href="/register"
              className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-lg bg-[#123b2b] px-6 py-4 text-sm font-semibold text-white hover:bg-[#09291f]"
            >
              Be part of the change
              <ArrowUpRight size={18}/>
            </Link>

          </ProReveal>

          <ProReveal delay={.15}>

            <CircularEconomy/>

          </ProReveal>

        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-3">

          {benefits.map(({ icon: Icon, title, text }, i) => (

            <ProReveal key={title} delay={i * .12}>

              <article className="pro-card h-full p-7">

                <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#e1ead9] text-[#123b2b]">
                  <Icon size={25}/>
                </span>

                <h3 className="mt-5 text-lg font-semibold text-[#123b2b]">
                  {title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#64736b]">
                  {text}
                </p>

              </article>

            </ProReveal>

          ))}

        </div>

      </div>

    </section>
  );
}
