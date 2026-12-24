import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  SignatureReveal,
  SignatureImage
} from "@/components/animations/signature-motion";

const tips = [
  ["Separate","Sort plastic, paper, glass and metal before collection."],
  ["Clean","Empty and rinse recyclable containers when appropriate."],
  ["Reuse","Give usable materials another life before discarding them."]
];

export default function RecyclingAwareness() {
  return (
    <section className="bg-[#f1f3ed] py-20 lg:py-28">

      <div className="corp-container grid items-center gap-12 lg:grid-cols-2 lg:gap-20">

        <SignatureImage className="corp-image relative aspect-[4/5] rounded-xl">

          <Image
            src="/images/recycling/awareness.webp"
            alt="Waste separation and recycling"
            fill
            sizes="(max-width:1024px) 100vw, 50vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"/>

          <div className="absolute bottom-8 left-8 right-8 text-white">

            <p className="corp-label text-[#c4ee91]">
              Everyday sustainability
            </p>

            <h3 className="mt-4 text-3xl font-semibold">
              Make every material count.
            </h3>

          </div>

        </SignatureImage>

        <div>

          <SignatureReveal>

            <p className="corp-label text-green-800">
              Recycle smarter
            </p>

            <h2 className="corp-heading mt-5 text-4xl md:text-6xl">
              Small habits.
              <br/>
              Big difference.
            </h2>

            <p className="mt-6 leading-8 text-slate-600">
              Start with simple everyday decisions that help
              reduce waste and recover valuable resources.
            </p>

          </SignatureReveal>

          <div className="mt-8">

            {tips.map(([title,text],i)=>(
              <SignatureReveal key={title} delay={i*.12}>

                <div className="flex gap-6 border-b border-green-900/15 py-6">

                  <span className="text-3xl font-light text-green-800">
                    0{i+1}
                  </span>

                  <div>
                    <h3 className="text-xl font-semibold">{title}</h3>
                    <p className="mt-2 text-sm leading-7 text-slate-600">{text}</p>
                  </div>

                </div>

              </SignatureReveal>
            ))}

          </div>

          <Link href="/waste-categories"
            className="corp-button corp-dark mt-8">
            Explore recyclable materials
            <ArrowUpRight size={18}/>
          </Link>

        </div>

      </div>
    </section>
  );
}
