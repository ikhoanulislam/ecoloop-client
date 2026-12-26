import Link from "next/link";
import { Recycle } from "lucide-react";

type Props = {
  variant?: "light" | "dark";
  className?: string;
};

export default function Logo({
  variant = "light",
  className = ""
}: Props) {

  const dark = variant === "dark";

  return (
    <Link
      href="/"
      aria-label="EcoLoop home"
      className={`group inline-flex shrink-0 items-center gap-2.5 ${className}`}
    >
      <span className={`grid h-11 w-11 place-items-center rounded-xl ${
        dark
          ? "bg-[#c4ee91] text-[#123b2b]"
          : "bg-[#123b2b] text-[#c4ee91]"
      }`}>

        <Recycle
          size={25}
          strokeWidth={2}
          aria-hidden="true"
          className="transition-transform duration-500 group-hover:rotate-[20deg] motion-reduce:transform-none"
        />

      </span>

      <span className={`text-[27px] font-bold leading-none tracking-[-.07em] ${
        dark ? "text-white" : "text-[#123b2b]"
      }`}>
        ecoLoop<span className={dark ? "text-[#c4ee91]" : "text-[#4d9c64]"}>.</span>
      </span>

    </Link>
  );
}
