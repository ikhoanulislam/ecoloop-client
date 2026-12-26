"use client";

import {
  Recycle,
  Truck,
  Layers,
  RefreshCw,
  PackageCheck
} from "lucide-react";

import { motion, useReducedMotion } from "motion/react";

const stages = [
  { label: "Collect", icon: Truck, position: "top-0 left-1/2 -translate-x-1/2" },
  { label: "Sort", icon: Layers, position: "right-0 top-1/2 -translate-y-1/2" },
  { label: "Recover", icon: PackageCheck, position: "bottom-0 left-1/2 -translate-x-1/2" },
  { label: "Reuse", icon: RefreshCw, position: "left-0 top-1/2 -translate-y-1/2" }
];

export default function CircularEconomy() {

  const reduced = useReducedMotion();

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]">

      <div className="absolute inset-[15%] rounded-full border-[22px] border-[#dce9d6]"/>

      <motion.div
        animate={reduced ? { rotate: 0 } : { rotate: 360 }}
        transition={{
          duration: reduced ? 0 : 28,
          repeat: reduced ? 0 : Infinity,
          ease: "linear"
        }}
        className="absolute inset-[15%] rounded-full border-[22px] border-transparent border-t-[#123b2b] border-r-[#78ad62] border-b-[#c4ee91]"
      />

      <div className="absolute inset-[30%] flex flex-col items-center justify-center rounded-full bg-[#123b2b] text-center text-white">

        <Recycle size={44} className="text-[#c4ee91]"/>

        <p className="mt-3 text-sm font-semibold sm:text-lg">
          Circular
          <br/>
          Economy
        </p>

      </div>

      {stages.map(({ label, icon: Icon, position }) => (

        <div
          key={label}
          className={`absolute z-10 flex w-20 flex-col items-center gap-2 rounded-2xl border border-[#123b2b]/10 bg-white p-3 shadow-sm sm:w-24 ${position}`}
        >

          <Icon size={23} className="text-[#28724d]"/>

          <span className="text-xs font-semibold text-[#123b2b]">
            {label}
          </span>

        </div>

      ))}

    </div>
  );
}
