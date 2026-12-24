import { FaFacebook, FaInstagram, FaLinkedin, FaYoutube } from "react-icons/fa";
import Link from "next/link";
import {
  Recycle,
  Mail, Phone, ArrowUpRight
} from "lucide-react";

const groups = [
  {
    title: "Company",
    links: [
      ["Home", "/"],
      ["About Us", "/about"],
      ["Our Services", "/services"],
      ["Waste Categories", "/waste-categories"]
    ]
  },
  {
    title: "Recycling",
    links: [
      ["Plastic Waste", "/waste-categories#plastic"],
      ["Paper & Cardboard", "/waste-categories#paper"],
      ["Glass Waste", "/waste-categories#glass"],
      ["Metal Waste", "/waste-categories#metal"]
    ]
  },
  {
    title: "Support",
    links: [
      ["Contact Us", "/contact"],
      ["Privacy Policy", "/privacy"],
      ["Terms & Conditions", "/terms"]
    ]
  }
];

const socials = [
  {
    icon: FaFacebook,
    label: "Facebook",
    url: process.env.NEXT_PUBLIC_FACEBOOK_URL
  },
  {
    icon: FaInstagram,
    label: "Instagram",
    url: process.env.NEXT_PUBLIC_INSTAGRAM_URL
  },
  {
    icon: FaLinkedin,
    label: "LinkedIn",
    url: process.env.NEXT_PUBLIC_LINKEDIN_URL
  },
  {
    icon: FaYoutube,
    label: "YouTube",
    url: process.env.NEXT_PUBLIC_YOUTUBE_URL
  }
];

export default function Footer() {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
  const phone = process.env.NEXT_PUBLIC_SUPPORT_PHONE;

  return (
    <footer className="bg-[#123b2b] text-white">

      <div className="corp-container">

        <div className="flex flex-wrap items-center justify-between gap-8 border-b border-white/15 py-12">

          <h2 className="corp-heading max-w-xl text-3xl md:text-4xl">
            Make your next pickup count.
          </h2>

          <Link
            href="/dashboard/request-pickup"
            className="corp-button corp-primary"
          >
            Request Waste Pickup
            <ArrowUpRight size={18} />
          </Link>

        </div>

        <div className="grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">

          <div>
            <Link href="/" className="flex items-center gap-3">

              <div className="rounded-md bg-[#c4ee91] p-3 text-green-950">
                <Recycle size={27} />
              </div>

              <span className="text-2xl font-bold">EcoLoop.</span>
            </Link>

            <p className="mt-6 text-sm leading-7 text-white/70">
              Smarter waste collection. Responsible recycling.
              Cleaner communities.
            </p>

            {email && (
              <a href={`mailto:${email}`} className="mt-5 flex items-center gap-2 break-all text-sm">
                <Mail size={16} /> {email}
              </a>
            )}

            {phone && (
              <a href={`tel:${phone}`} className="mt-3 flex items-center gap-2 text-sm">
                <Phone size={16} /> {phone}
              </a>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              {socials.filter(item => item.url?.startsWith("https://")).map(
                ({ icon: Icon, label, url }) => (
                  <a
                    key={label}
                    href={url}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-white/20 p-3 transition hover:bg-[#c4ee91] hover:text-green-950"
                  >
                    <Icon size={18} />
                  </a>
                )
              )}
            </div>
          </div>

          {groups.map(group => (
            <div key={group.title}>
              <h3 className="font-semibold">{group.title}</h3>

              <div className="mt-6 space-y-4">
                {group.links.map(([label, href]) => (
                  <Link
                    key={href}
                    href={href}
                    className="block text-sm text-white/70 transition hover:text-[#c4ee91]"
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          ))}

        </div>

        <div className="flex flex-wrap justify-between gap-4 border-t border-white/15 py-6 text-xs text-white/60">
          <p>Copyright 2026 EcoLoop. All rights reserved.</p>
          <p>Collect. Recycle. Renew.</p>
        </div>

      </div>
    </footer>
  );
}

