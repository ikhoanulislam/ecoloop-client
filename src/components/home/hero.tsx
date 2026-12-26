"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  Leaf,
  Truck,
  ShieldCheck,
  Recycle
} from "lucide-react";

import { motion, useReducedMotion } from "motion/react";

const features = [
  {
    icon: Truck,
    title: "Easy collection",
    text: "Pickup at your doorstep"
  },
  {
    icon: ShieldCheck,
    title: "Transparent pricing",
    text: "Clear weight-based fees"
  },
  {
    icon: Recycle,
    title: "Circular future",
    text: "Responsible recycling"
  }
];

export default function Hero() {

  const reduced = useReducedMotion();

  return (
    <section className="overflow-hidden bg-[#f1f3ed] text-[#123b2b]">

      <div className="pro-container">

        <div className="grid items-center gap-10 py-12 lg:min-h-[690px] lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:py-16">

          {/* LEFT CONTENT */}

          <div className="relative z-10">

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : .6 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#123b2b]/15 bg-white/60 px-4 py-2"
            >
              <Leaf size={15} className="text-[#28724d]"/>

              <span className="text-[10px] font-semibold tracking-[.16em]">
                THE FUTURE IS CIRCULAR
              </span>

            </motion.div>

            <h1 className="editorial-hero-heading mt-8">

              {["Waste less.", "Live better.", "Go greener."].map((line, i) => (

                <span
                  key={line}
                  className="block overflow-hidden pb-2"
                >

                  <motion.span
                    initial={reduced ? false : { y: "110%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{
                      duration: reduced ? 0 : .8,
                      delay: reduced ? 0 : .1 + i * .15,
                      ease: [.22, 1, .36, 1]
                    }}
                    className={`block ${
                      i === 2 ? "text-[#4c8546]" : ""
                    }`}
                  >
                    {line}
                  </motion.span>

                </span>

              ))}

            </h1>

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduced ? 0 : .65,
                delay: reduced ? 0 : .5
              }}
            >

              <p className="mt-5 max-w-lg text-base leading-8 text-[#53665a] md:text-lg">
                A smarter way to manage everyday waste.
                Schedule convenient pickups, recycle responsibly
                and contribute to a cleaner tomorrow.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-5">

                <Link
                  href="/dashboard/request-pickup"
                  className="editorial-hero-cta group"
                >
                  Request Waste Pickup

                  <ArrowUpRight
                    size={20}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
                  />

                </Link>

                <Link
                  href="/services"
                  className="group inline-flex min-h-12 items-center gap-2 text-sm font-semibold"
                >
                  Explore Services

                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
                  />

                </Link>

              </div>

              <div className="mt-9 flex items-center gap-3 text-sm text-[#53665a]">

                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#dcebd3]">
                  <Recycle size={19}/>
                </span>

                Collect. Recycle. Renew.

              </div>

            </motion.div>

          </div>

          {/* RIGHT VISUAL */}

          <motion.div
            initial={reduced ? false : {
              opacity: 0,
              x: 30,
              scale: .97
            }}
            animate={{
              opacity: 1,
              x: 0,
              scale: 1
            }}
            transition={{
              duration: reduced ? 0 : 1,
              ease: [.22, 1, .36, 1]
            }}
            className="relative min-w-0"
          >

            <div className="editorial-hero-photo relative isolate overflow-hidden rounded-[28px]">

              <Image
                src="/images/hero/hero.webp"
                alt="Waste collection and recycling services"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 52vw"
                className="object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#09291f]/50 via-transparent to-transparent"/>

              <div className="absolute right-5 top-5 rounded-full bg-[#c4ee91] px-4 py-2 text-xs font-semibold text-[#123b2b]">
                Sustainable living
              </div>

              <div className="absolute bottom-7 left-7 right-7 text-white">

                <p className="text-[10px] font-semibold tracking-[.18em]">
                  A BETTER WAY FORWARD
                </p>

                <p className="mt-2 max-w-xs text-2xl font-semibold leading-tight">
                  Cleaner communities.
                  Greener possibilities.
                </p>

              </div>

            </div>

            {/* FLOATING SERVICE CARD */}

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduced ? 0 : .7,
                delay: reduced ? 0 : .7
              }}
              className="editorial-floating-card"
            >

              <div className="flex items-center gap-4">

                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#e4efdf]">
                  <Truck size={25}/>
                </span>

                <div>
                  <p className="text-sm font-semibold">
                    Doorstep collection
                  </p>

                  <p className="mt-1 text-xs text-[#64736b]">
                    Simple. Convenient. Responsible.
                  </p>
                </div>

              </div>

            </motion.div>

          </motion.div>

        </div>

        {/* FEATURE STRIP */}

        <div className="grid divide-y divide-[#123b2b]/10 border-t border-[#123b2b]/15 pb-5 md:grid-cols-3 md:divide-x md:divide-y-0">

          {features.map(({ icon: Icon, title, text }, i) => (

            <motion.div
              key={title}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: reduced ? 0 : .5,
                delay: reduced ? 0 : i * .12
              }}
              className="flex items-center gap-4 px-4 py-6 lg:px-8"
            >

              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#e1ead9]">
                <Icon size={24}/>
              </span>

              <div>
                <h3 className="text-sm font-semibold">{title}</h3>
                <p className="mt-1 text-xs text-[#64736b]">{text}</p>
              </div>

            </motion.div>

          ))}

        </div>

      </div>

    </section>
  );
}
