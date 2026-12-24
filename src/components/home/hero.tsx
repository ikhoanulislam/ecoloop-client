"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight, ArrowDown, Truck,
  ShieldCheck, Recycle
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export default function Hero() {
  const reduced = useReducedMotion();

  return (
    <section className="bg-[#123b2b]">

      <div className="relative isolate flex min-h-[650px] items-center overflow-hidden lg:min-h-[760px]">

        <div className="absolute inset-0 signature-hero-image">
          <Image
            src="/images/hero/hero.webp"
            alt="Waste collection and recycling services"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-r from-[#08271e] via-[#08271e]/80 to-[#08271e]/20" />

        <div className="corp-container relative py-24">

          <div className="max-w-4xl text-white">

            <motion.p
              initial={reduced ? false : {opacity:0,y:16}}
              animate={{opacity:1,y:0}}
              transition={{duration:reduced?0:.6}}
              className="corp-label text-[#c4ee91]"
            >
              Rethink waste. Reimagine tomorrow.
            </motion.p>

            <h1 className="corp-heading mt-7 text-5xl sm:text-7xl lg:text-[88px]">

              {["A cleaner world","starts with you."].map((line,i)=>(
                <span key={line} className="block overflow-hidden py-1">
                  <motion.span
                    initial={reduced?false:{y:"105%",opacity:0}}
                    animate={{y:0,opacity:1}}
                    transition={{
                      duration:reduced?0:.85,
                      delay:reduced?0:.15+i*.18,
                      ease:[.22,1,.36,1]
                    }}
                    className={`block ${i===1?"text-[#c4ee91]":""}`}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}

            </h1>

            <motion.div
              initial={reduced?false:{opacity:0,y:20}}
              animate={{opacity:1,y:0}}
              transition={{duration:reduced?0:.7,delay:reduced?0:.5}}
            >

              <p className="mt-7 max-w-xl text-lg leading-8 text-white/80">
                Smart collection. Simple recycling. Sustainable living.
                Make responsible waste management part of your everyday life.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">

                <Link href="/dashboard/request-pickup"
                  className="corp-button corp-primary">
                  Request Waste Pickup
                  <ArrowUpRight size={20}/>
                </Link>

                <Link href="/services"
                  className="corp-button border border-white/40 text-white hover:bg-white/10">
                  Explore Services
                  <ArrowUpRight size={18}/>
                </Link>

              </div>
            </motion.div>

          </div>

        </div>

        <a href="#signature-services"
          aria-label="Scroll to waste categories"
          className="absolute bottom-8 right-8 hidden items-center gap-3 text-xs text-white/80 md:flex">

          Discover EcoLoop

          <span className="signature-scroll rounded-full border border-white/40 p-3">
            <ArrowDown size={20}/>
          </span>

        </a>

      </div>

      <div id="signature-services"
        className="corp-container grid divide-y divide-white/15 text-white md:grid-cols-3 md:divide-x md:divide-y-0">

        {[
          [Truck,"Convenient Collection","Waste pickup made simple."],
          [ShieldCheck,"Transparent Pricing","Clear weight-based fees."],
          [Recycle,"Responsible Recycling","Giving materials a second life."]
        ].map(([Icon,title,text])=>{
          const FeatureIcon=Icon as typeof Truck;

          return (
            <div key={String(title)} className="flex items-center gap-5 px-5 py-8">

              <FeatureIcon size={32} className="shrink-0 text-[#c4ee91]"/>

              <div>
                <h3 className="font-semibold">{String(title)}</h3>
                <p className="mt-1 text-sm text-white/65">{String(text)}</p>
              </div>

            </div>
          );
        })}

      </div>

    </section>
  );
}
