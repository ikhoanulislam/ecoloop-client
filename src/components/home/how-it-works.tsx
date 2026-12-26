"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  CalendarDays,
  ClipboardCheck,
  Truck,
  Wallet,
  Recycle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion
} from "motion/react";

const steps = [
  {
    label: "Request",
    title: "Your journey starts at home.",
    description:
      "Choose your waste categories, estimate their weight and request a convenient doorstep pickup.",
    image: "/images/signature/request.webp",
    icon: CalendarDays,
    detail: "Choose materials and preferred schedule."
  },
  {
    label: "Approve",
    title: "We take care of the planning.",
    description:
      "Your pickup request is reviewed and assigned to an operator for collection.",
    image: "/images/signature/approval.webp",
    icon: ClipboardCheck,
    detail: "Request review and operator assignment."
  },
  {
    label: "Collect",
    title: "From your doorstep to ours.",
    description:
      "The assigned operator collects your materials and records their actual weight.",
    image: "/images/signature/collection.webp",
    icon: Truck,
    detail: "Doorstep collection and weight verification."
  },
  {
    label: "Pay",
    title: "Transparent. Simple. Secure.",
    description:
      "Your final collection fee is calculated using the actual weight and applicable category rates.",
    image: "/images/signature/payment.webp",
    icon: Wallet,
    detail: "Verified weight-based collection fees."
  },
  {
    label: "Recycle",
    title: "Waste becomes a new beginning.",
    description:
      "Collected materials are sorted and responsibly processed for recycling, reuse or disposal.",
    image: "/images/signature/facility.webp",
    icon: Recycle,
    detail: "Responsible material recovery."
  }
];

export default function HowItWorks() {

  const [active, setActive] = useState(0);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const reduced = useReducedMotion();

  const current = steps[active];
  const Icon = current.icon;

  return (

    <section
      id="how-it-works"
      className="overflow-hidden bg-[#f1f3ed] py-16 md:py-24"
    >

      <div className="pro-container">

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10 max-w-3xl"
        >

          <p className="pro-eyebrow text-[#28724d]">
            The EcoLoop experience
          </p>

          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-[#123b2b] md:text-6xl">
            From your doorstep to a greener planet.
          </h2>

          <p className="mt-5 max-w-xl text-sm leading-7 text-[#64736b] md:text-base">
            Five simple steps. One responsible recycling journey.
          </p>

        </motion.div>

        <div className="grid grid-cols-5 gap-1.5 md:gap-3">

          {steps.map((step, index) => {

            const StepIcon = step.icon;

            return (

              <button
                key={step.label}
                type="button"
                aria-pressed={active === index}
                onClick={() => setActive(index)}
                className={`relative flex min-w-0 flex-col items-center gap-2 rounded-xl border px-1 py-4 transition-colors md:items-start md:p-5 ${
                  active === index
                    ? "border-[#123b2b] bg-[#123b2b] text-white"
                    : "border-[#dce5dc] bg-white text-[#123b2b]"
                }`}
              >

                <span className="text-[10px] opacity-70">
                  0{index + 1}
                </span>

                <StepIcon
                  size={23}
                  strokeWidth={1.7}
                  className={
                    active === index
                      ? "text-[#c4ee91]"
                      : "text-[#28724d]"
                  }
                />

                <span className="text-[10px] font-semibold sm:text-sm">
                  {step.label}
                </span>

              </button>

            );

          })}

        </div>

        <div className="my-5 h-1 overflow-hidden rounded-full bg-[#dce5dc]">

          <motion.div
            animate={{ width: `${(active + 1) * 20}%` }}
            transition={{ duration: reduced ? 0 : 0.4 }}
            className="h-full rounded-full bg-[#28724d]"
          />

        </div>

        <AnimatePresence mode="wait">

          <motion.article
            key={active}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.3 }}
            className="grid overflow-hidden rounded-[24px] border border-[#dce5dc] bg-white lg:grid-cols-[1.15fr_1fr]"
          >

            <div className="eco-journey-photo relative min-h-[260px] overflow-hidden bg-[#123b2b] md:min-h-[400px]">

              {!failedImages.includes(current.image) ? (

                <Image
                  src={current.image}
                  alt={`${current.label} stage of the recycling journey`}
                  fill
                  sizes="(max-width:1024px) 100vw, 650px"
                  className="object-cover"
                  onError={() =>
                    setFailedImages(previous => [
                      ...previous,
                      current.image
                    ])
                  }
                />

              ) : (

                <div className="absolute inset-0 grid place-items-center">

                  <Icon
                    size={100}
                    strokeWidth={1}
                    className="text-[#c4ee91]"
                  />

                </div>

              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"/>

              <div className="absolute bottom-5 left-5 flex items-center gap-3 text-white">

                <span className="grid h-10 w-10 place-items-center rounded-full bg-white/20 backdrop-blur-md">

                  <Icon size={20}/>

                </span>

                <span className="text-xs font-medium">
                  The EcoLoop journey
                </span>

              </div>

            </div>

            <div className="flex flex-col justify-center p-6 md:p-10 lg:p-12">

              <p className="text-xs font-semibold uppercase tracking-widest text-[#28724d]">
                Step 0{active + 1} / 05
              </p>

              <h3 className="mt-5 text-3xl font-semibold tracking-tight text-[#123b2b] md:text-4xl">
                {current.title}
              </h3>

              <p className="mt-5 text-sm leading-7 text-[#64736b] md:text-base">
                {current.description}
              </p>

              <div className="mt-6 flex items-center gap-3 rounded-xl bg-[#f1f3ed] p-4">

                <Icon
                  size={22}
                  className="shrink-0 text-[#28724d]"
                />

                <p className="text-xs font-medium text-[#123b2b]">
                  {current.detail}
                </p>

              </div>

              <div className="mt-8 flex items-center gap-3">

                <button
                  type="button"
                  aria-label="Previous step"
                  disabled={active === 0}
                  onClick={() => setActive(i => i - 1)}
                  className="grid h-11 w-11 place-items-center rounded-full border border-[#dce5dc] text-[#123b2b] disabled:opacity-30"
                >

                  <ArrowLeft size={20}/>

                </button>

                <button
                  type="button"
                  aria-label="Next step"
                  disabled={active === steps.length - 1}
                  onClick={() => setActive(i => i + 1)}
                  className="grid h-11 w-11 place-items-center rounded-full bg-[#123b2b] text-white disabled:opacity-30"
                >

                  <ArrowRight size={20}/>

                </button>

                <span className="ml-auto text-xs text-[#64736b]">
                  0{active + 1} / 05
                </span>

              </div>

            </div>

          </motion.article>

        </AnimatePresence>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-5">

          <p className="text-sm text-[#64736b]">
            A cleaner future begins with your first pickup.
          </p>

          <Link
            href="/dashboard/request-pickup"
            className="inline-flex min-h-12 items-center gap-3 rounded-xl bg-[#123b2b] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#28724d]"
          >

            Request a pickup

            <ArrowUpRight size={18}/>

          </Link>

        </div>

      </div>

    </section>

  );

}
