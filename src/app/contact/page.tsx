import InformationPage from "@/components/shared/information-page";
import Link from "next/link";
import { Mail, ArrowUpRight, MessageCircle } from "lucide-react";

export default function ContactPage() {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;

  return (
    <InformationPage
      title="Contact Us"
      description="Need help with collection, recycling or your account?"
    >
      <div className="grid gap-6 sm:grid-cols-2">

        <article className="rounded-lg border p-8">
          <Mail size={32} className="text-green-800" />
          <h2 className="mt-5 text-xl font-semibold text-green-950">
            Customer Support
          </h2>
          <p className="mt-3 leading-7">
            Get assistance with your EcoLoop account and collection requests.
          </p>

          {email ? (
            <a
              href={`mailto:${email}`}
              className="mt-5 block break-all font-semibold text-green-800"
            >
              {email}
            </a>
          ) : (
            <p className="mt-5 text-sm text-slate-500">
              Support email has not been configured yet.
            </p>
          )}
        </article>

        <article className="rounded-lg border p-8">
          <MessageCircle size={32} className="text-green-800" />
          <h2 className="mt-5 text-xl font-semibold text-green-950">
            Recycling Guidance
          </h2>
          <p className="mt-3 leading-7">
            Explore recyclable materials or ask EcoAI for guidance.
          </p>
          <Link
            href="/waste-categories"
            className="mt-5 flex items-center gap-2 font-semibold text-green-800"
          >
            Explore categories <ArrowUpRight size={17} />
          </Link>
        </article>

      </div>

      <div className="bg-[#f1f3ed] p-8">
        <h2 className="text-2xl font-semibold text-green-950">
          Need to manage a pickup?
        </h2>
        <p className="mt-3 leading-7">
          Sign in to view your collection requests and payment information.
        </p>
        <Link href="/login" className="corp-button corp-dark mt-6">
          Sign in <ArrowUpRight size={18} />
        </Link>
      </div>
    </InformationPage>
  );
}
