import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Leaf, Recycle } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: ReactNode;
  title?: string;
  description?: string;
  subtitle?: string;
}) {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1fr_1fr]">

      <aside className="relative hidden min-h-screen overflow-hidden bg-[#123b2b] lg:flex">

        <Image
          src="/images/recycling/awareness.webp"
          alt="Responsible waste recycling"
          fill
          sizes="50vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-br from-[#09291f]/95 via-[#123b2b]/85 to-[#123b2b]/50" />

        <div className="relative flex w-full flex-col justify-between p-12 xl:p-16">

          <Link href="/" className="flex items-center gap-3 text-white">
            <Recycle size={32} className="text-[#c4ee91]" />
            <span className="text-2xl font-bold">EcoLoop.</span>
          </Link>

          <div className="max-w-xl text-white">
            <p className="corp-label text-[#c4ee91]">
              A circular future
            </p>

            <h2 className="corp-heading mt-6 text-5xl xl:text-7xl">
              A better tomorrow starts here.
            </h2>

            <p className="mt-7 max-w-md text-lg leading-8 text-white/75">
              Join a community that believes responsible
              waste management can make a difference.
            </p>
          </div>

          <div className="flex items-center gap-3 border-t border-white/20 pt-6 text-sm text-white/70">
            <Leaf size={19} className="text-[#c4ee91]" />
            Collect. Recycle. Renew.
          </div>

        </div>
      </aside>

      <section className="flex min-h-screen flex-col px-6 py-8 sm:px-12">

        <Link
          href="/"
          className="inline-flex items-center gap-2 self-start text-sm font-medium text-green-900"
        >
          <ArrowLeft size={17} />
          Back to website
        </Link>

        <div className="eco-enter mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {children}
        </div>

        <p className="text-center text-xs text-slate-400">
          Copyright 2026 EcoLoop.
        </p>

      </section>
    </main>
  );
}
