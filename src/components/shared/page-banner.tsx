import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function PageBanner({
  breadcrumb,
  eyebrow,
  title,
  description,
  image = "/images/about/team.webp",
}: {
  breadcrumb: string;
  eyebrow: string;
  title: string;
  description: string;
  image?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-[#123b2b]">

      <Image
        src={image}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#09291f]/95 via-[#09291f]/85 to-[#09291f]/50" />

      <div className="corp-container relative py-16 text-white md:py-24">

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-sm text-white/70"
        >
          <Link href="/" className="hover:text-white">
            Home
          </Link>

          <ChevronRight size={15} />

          <span aria-current="page">
            {breadcrumb}
          </span>
        </nav>

        <div className="eco-enter mt-10 max-w-3xl">

          <p className="corp-label text-[#c4ee91]">
            {eyebrow}
          </p>

          <h1 className="corp-heading mt-5 text-4xl sm:text-5xl lg:text-7xl">
            {title}
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-white/80 md:text-lg">
            {description}
          </p>

        </div>

      </div>
    </section>
  );
}
