import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

import { ArrowLeft, Leaf, Recycle, ShieldCheck } from "lucide-react";
import Logo from "@/components/layout/logo";

type Props = {
  children: ReactNode;
  title?: string;
  description?: string;
  subtitle?: string;
};

export default function AuthLayout({
  children
}: Props) {
  return (
    <main className="min-h-dvh bg-[#f1f3ed] p-3 md:p-5">

      <div className="grid min-h-[calc(100dvh-40px)] overflow-hidden rounded-[24px] bg-white lg:grid-cols-[1fr_1fr]">

        <aside className="relative isolate hidden overflow-hidden bg-[#123b2b] lg:flex lg:flex-col">

          <Image
            src="/images/recycling/awareness.webp"
            alt="Responsible recycling and sustainability"
            fill
            sizes="50vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-b from-[#09291f]/75 via-[#09291f]/25 to-[#09291f]/95"/>

          <div className="relative z-10 p-10">

            <Logo variant="dark"/>

          </div>

          <div className="relative z-10 mt-auto p-10 xl:p-16">

            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-xs text-white">

              <Leaf size={15} className="text-[#c4ee91]"/>
              The future is circular

            </div>

            <h2 className="mt-8 max-w-xl text-5xl font-semibold leading-tight tracking-tight text-white xl:text-6xl">
              Good choices.
              <br/>
              <span className="text-[#c4ee91]">
                Greener futures.
              </span>
            </h2>

            <p className="mt-6 max-w-md leading-8 text-white/75">
              Join a smarter approach to waste collection
              and responsible recycling.
            </p>

            <div className="mt-10 flex flex-wrap gap-5 text-sm text-white">

              <span className="flex items-center gap-2">
                <Recycle size={18} className="text-[#c4ee91]"/>
                Responsible recycling
              </span>

              <span className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-[#c4ee91]"/>
                Transparent pricing
              </span>

            </div>

          </div>

        </aside>

        <section className="flex min-w-0 flex-col px-6 py-8 sm:px-12">

          <div className="flex items-center justify-between gap-4">

            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-[#64736b] hover:text-[#123b2b]"
            >
              <ArrowLeft size={17}/>
              Back to home
            </Link>

            <div className="lg:hidden">
              <Logo/>
            </div>

          </div>

          <div className="eco-auth-form mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">

            {children}

          </div>

          <div className="flex flex-wrap justify-center gap-5 text-xs text-[#64736b]">

            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Service</Link>
            <Link href="/contact">Contact</Link>

          </div>

        </section>

      </div>

    </main>
  );
}

