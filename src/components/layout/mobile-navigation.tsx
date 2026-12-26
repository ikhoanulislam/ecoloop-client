"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  Layers,
  Truck,
  UserRound
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getDashboardRoute } from "@/types/auth";

function MobileNavigationContent() {

  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  const role = (
    session?.user as { role?: string } | undefined
  )?.role;

  const validRole =
    role === "customer" ||
    role === "operator" ||
    role === "admin";

  const accountHref =
    session && validRole
      ? getDashboardRoute(role)
      : "/login";

  const hidden = [
    "/dashboard",
    "/operator",
    "/admin",
    "/login",
    "/register",
    "/auth"
  ].some(route =>
    pathname === route ||
    pathname.startsWith(`${route}/`)
  );

  if (hidden) return null;

  const links = [
    { label: "Home", href: "/", icon: House },
    {
      label: "Categories",
      href: "/waste-categories",
      icon: Layers
    },
    {
      label: "Pickup",
      href: "/dashboard/request-pickup",
      icon: Truck
    },
    {
      label: "Account",
      href: accountHref,
      icon: UserRound
    }
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="eco-mobile-navigation"
    >

      {links.map(({ label, href, icon: Icon }) => {

        const active =
          pathname === href ||
          (href !== "/" &&
            pathname.startsWith(`${href}/`));

        return (
          <Link
            key={label}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`eco-mobile-nav-item ${
              active ? "eco-mobile-nav-active" : ""
            }`}
          >

            <span className={
              label === "Pickup"
                ? "eco-mobile-pickup-icon"
                : ""
            }>

              <Icon size={21} strokeWidth={1.8}/>

            </span>

            <span>
              {label === "Account" && isPending
                ? "Account"
                : label}
            </span>

          </Link>
        );

      })}

    </nav>
  );
}


import { Suspense as NavigationSuspense } from "react";

export default function MobileNavigation() {
  return (
    <NavigationSuspense fallback={null}>
      <MobileNavigationContent />
    </NavigationSuspense>
  );
}
