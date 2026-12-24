import Link from "next/link";
import { Leaf, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f1f3ed] px-6">

      <div className="eco-enter max-w-xl text-center">

        <Leaf size={70} className="mx-auto text-green-800" />

        <p className="mt-5 text-8xl font-bold tracking-tight text-[#123b2b]">
          404
        </p>

        <h1 className="corp-heading mt-6 text-4xl">
          Looks like we&apos;ve lost our way.
        </h1>

        <p className="mt-5 leading-7 text-slate-600">
          The page you are looking for could not be found.
        </p>

        <Link href="/" className="corp-button corp-dark mt-8">
          <ArrowLeft size={18} />
          Back to homepage
        </Link>

      </div>

    </main>
  );
}
