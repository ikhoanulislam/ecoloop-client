import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "accent" | "outline" | "light";
  className?: string;
  arrow?: boolean;
};

const variants = {
  primary:
    "bg-[#123b2b] text-white hover:bg-[#09291f]",
  accent:
    "bg-[#c4ee91] text-[#10221b] hover:bg-[#d5f5b0]",
  outline:
    "border border-[#123b2b]/25 text-[#123b2b] hover:bg-[#f1f3ed]",
  light:
    "border border-white/40 text-white hover:bg-white/10"
};

export default function PremiumButton({
  href,
  children,
  variant = "primary",
  className = "",
  arrow = true
}: Props) {
  return (
    <Link
      href={href}
      className={[
        "group inline-flex min-h-12 items-center",
        "justify-center gap-3 rounded-lg px-6 py-3.5",
        "text-sm font-semibold transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-4",
        variants[variant],
        className
      ].join(" ")}
    >
      {children}

      {arrow && (
        <ArrowUpRight
          size={18}
          aria-hidden="true"
          className="shrink-0 transition-transform
          group-hover:-translate-y-0.5
          group-hover:translate-x-0.5
          motion-reduce:transform-none"
        />
      )}
    </Link>
  );
}
