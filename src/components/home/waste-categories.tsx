"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { usePublicCategories } from "@/features/categories/use-public-categories";
import CategoryFeedback from "@/components/categories/category-feedback";
import { ProReveal } from "@/components/design/pro-motion";

export default function WasteCategories() {

  const { categories, loading, error, reload } = usePublicCategories();

  return (
    <section className="pro-section bg-white">

      <div className="pro-container">

        <ProReveal>

          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">

            <div>

              <p className="pro-eyebrow text-[#28724d]">
                What we collect
              </p>

              <h2 className="pro-heading mt-4 text-[#123b2b]">
                Not waste.
                <br/>
                Resources.
              </h2>

              <p className="pro-description mt-5 max-w-xl">
                Give everyday materials a second life
                through responsible collection and recycling.
              </p>

            </div>

            <Link
              href="/waste-categories"
              className="group inline-flex items-center gap-3 rounded-lg border border-[#123b2b]/20 px-6 py-4 text-sm font-semibold text-[#123b2b] hover:bg-[#f1f3ed]"
            >
              Explore all materials
              <ArrowRight size={18}/>
            </Link>

          </div>

        </ProReveal>

        <CategoryFeedback
          loading={loading}
          error={error}
          empty={categories.length === 0}
          reload={reload}
        />

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

          {!loading && !error && categories.map((category, index) => (

            <ProReveal
              key={category._id}
              delay={Math.min(index * .1, .3)}
            >

              <article className="editorial-category group relative isolate overflow-hidden rounded-[22px] bg-[#123b2b]">

                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width:640px) 100vw, (max-width:1280px) 50vw, 25vw"
                  className="object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#071e16] via-[#071e16]/35 to-transparent"/>

                <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-2 text-xs font-semibold text-[#123b2b]">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="absolute inset-x-0 bottom-0 p-6 text-white">

                  <p className="text-xs font-semibold uppercase tracking-widest text-[#c4ee91]">
                    Recyclable material
                  </p>

                  <h3 className="mt-3 text-2xl font-semibold tracking-tight">
                    {category.name}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-white/80">
                    {category.description}
                  </p>

                  <div className="mt-5 border-t border-white/20 pt-5">

                    <p className="text-xs text-white/70">
                      Estimated collection rate
                    </p>

                    <p className="mt-1 text-xl font-semibold text-[#c4ee91]">
                      BDT {category.pricePerKg}
                      <span className="text-xs font-normal"> / kg</span>
                    </p>

                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-4">

                    <Link
                      href={`/waste-categories#${category._id}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold"
                    >
                      Learn more
                      <ArrowUpRight size={16}/>
                    </Link>

                    <Link
                      href={`/dashboard/request-pickup?category=${category._id}`}
                      aria-label={`Request pickup for ${category.name}`}
                      className="ml-auto grid h-11 w-11 place-items-center rounded-full bg-[#c4ee91] text-[#123b2b] transition-transform group-hover:-rotate-12 motion-reduce:transform-none"
                    >
                      <ArrowUpRight size={21}/>
                    </Link>

                  </div>

                </div>

              </article>

            </ProReveal>

          ))}

        </div>

      </div>

    </section>
  );
}

