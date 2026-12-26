import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Leaf } from "lucide-react";
import { ProReveal } from "@/components/design/pro-motion";

type Props = {
  breadcrumb: string;
  eyebrow: string;
  title: string;
  description: string;
  image?: string;
};

export default function PageBanner({
  breadcrumb,
  eyebrow,
  title,
  description,
  image = "/images/about/team.webp"
}: Props) {
  return (
    <section className="overflow-hidden bg-[#f1f3ed]">

      <div className="pro-container py-10 lg:py-16">

        <nav aria-label="Breadcrumb"
          className="mb-10 flex items-center gap-3 text-xs text-[#64736b]">

          <Link href="/">Home</Link>
          <ChevronRight size={14}/>
          <span aria-current="page" className="font-semibold text-[#123b2b]">
            {breadcrumb}
          </span>

        </nav>

        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">

          <ProReveal>

            <div className="flex items-center gap-2 text-[#28724d]">
              <Leaf size={17}/>
              <p className="pro-eyebrow">{eyebrow}</p>
            </div>

            <h1 className="pro-heading mt-6 text-[#123b2b]">
              {title}
            </h1>

            <p className="pro-description mt-6 max-w-xl">
              {description}
            </p>

          </ProReveal>

          <ProReveal delay={.15}>

            <div className="pro-image aspect-[16/10] bg-[#dce9d6]">

              <Image
                src={image}
                alt={breadcrumb}
                fill
                sizes="(max-width:1024px) 100vw, 50vw"
                className="object-cover"
              />

            </div>

          </ProReveal>

        </div>

      </div>

    </section>
  );
}
