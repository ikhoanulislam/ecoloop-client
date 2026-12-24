import Link from "next/link";
import { Recycle } from "lucide-react";

export default function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14532d] text-white">
        <Recycle size={24} strokeWidth={2} />
      </span>
      <span className="text-2xl font-bold tracking-tight text-[#14532d]">
        EcoLoop<span className="text-[#22c55e]">.</span>
      </span>
    </Link>
  );
}
