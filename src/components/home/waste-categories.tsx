import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { demoCategories } from "@/data/waste-categories";

export default function WasteCategories() {
  const categories = demoCategories.filter(item => item.active);

  return (
    <section className="bg-white py-20 lg:py-28">

      <div className="corp-container">

        <div className="grid items-end gap-6 lg:grid-cols-2">

          <div>
            <p className="corp-label text-[#28724d]">
              01 / Our services
            </p>

            <h2 className="corp-heading mt-5 text-4xl text-[#10221b] md:text-6xl">
              Waste is a resource.
              <br />
              Not an ending.
            </h2>
          </div>

          <div className="lg:justify-self-end">
            <p className="max-w-md leading-7 text-slate-600">
              We help recover recyclable materials through
              convenient collection and responsible processing.
            </p>

            <Link
              href="/waste-categories"
              className="mt-5 inline-flex items-center gap-3 font-semibold text-[#123b2b]"
            >
              View all categories
              <ArrowUpRight size={18} />
            </Link>
          </div>

        </div>

        <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">

          {categories.map((category, index) => (

            <article key={category.id} className="group">

              <Link
                href={`/waste-categories#${category.id}`}
                className="block"
              >

                <div className="corp-image aspect-[4/3] rounded-sm bg-[#f1f3ed]">

                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />

                </div>

                <div className="border-b border-slate-200 py-6">

                  <p className="corp-label text-[#28724d]">
                    0{index + 1} / Material recovery
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-3">

                    <h3 className="text-xl font-semibold text-[#10221b]">
                      {category.name}
                    </h3>

                    <ArrowUpRight
                      size={22}
                      className="shrink-0 text-green-800 transition group-hover:-translate-y-1 group-hover:translate-x-1"
                    />

                  </div>

                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {category.description}
                  </p>

                  <p className="mt-4 text-sm font-semibold text-green-800">
                    BDT {category.pricePerKg} / kg
                  </p>

                </div>

              </Link>

            </article>

          ))}

        </div>

      </div>
    </section>
  );
}
