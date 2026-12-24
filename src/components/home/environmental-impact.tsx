
import Link from "next/link";
import { ArrowUpRight, Leaf } from "lucide-react";
import { SignatureReveal } from "@/components/animations/signature-motion";

export default function EnvironmentalImpact() {
  return (
    <section className="relative isolate overflow-hidden bg-[#123b2b]">

      <div className="absolute inset-0 signature-impact-background"/>

      <div className="absolute inset-0 bg-gradient-to-b from-[#09291f]/60 via-[#09291f]/75 to-[#09291f]/90"/>

      <div className="corp-container relative py-24 text-center text-white lg:py-40">

        <SignatureReveal>

          <Leaf size={40} className="mx-auto text-[#c4ee91]"/>

          <p className="corp-label mt-6 text-[#c4ee91]">
            Small actions. Lasting change.
          </p>

          <h2 className="corp-heading mx-auto mt-6 max-w-4xl text-5xl md:text-7xl">
            There is no planet B.
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-white/80">
            Every responsible choice contributes to cleaner
            communities and a more sustainable tomorrow.
          </p>

          <Link href="/register"
            className="corp-button corp-primary mt-10">
            Be part of the change
            <ArrowUpRight size={20}/>
          </Link>

        </SignatureReveal>

      </div>
    </section>
  );
}

