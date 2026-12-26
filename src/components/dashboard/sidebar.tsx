"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import {
  Recycle,
  ArrowUpRight,
  LogOut,
  ChevronRight,
  X
} from "lucide-react";

import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { dashboardNavigation } from "@/features/dashboard/navigation";
import type { UserRole } from "@/types/auth";

type Props = {
  role: UserRole;
  onClose?: () => void;
};

export default function DashboardSidebar({
  role,
  onClose
}: Props) {

  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const links = dashboardNavigation[role];

  function isActive(href: string) {

    if (
      href === "/dashboard" ||
      href === "/operator/dashboard" ||
      href === "/admin/dashboard"
    ) {
      return pathname === href;
    }

    return pathname === href ||
      pathname.startsWith(`${href}/`);
  }

  async function logout() {

    if (busy) return;

    setBusy(true);

    try {

      const result = await authClient.signOut();

      if (result.error) {
        throw new Error("Sign out failed");
      }

      toast.success("Signed out successfully");
      router.replace("/login");
      router.refresh();

    } catch {

      toast.error("Unable to sign out. Please try again.");

    } finally {

      setBusy(false);

    }

  }

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col overflow-y-auto bg-[#123b2b] px-4 py-6 text-white">

      <div className="flex items-center justify-between px-2">

        <Link
          href="/"
          onClick={onClose}
          className="flex items-center gap-3"
        >

          <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#c4ee91] text-[#123b2b]">
            <Recycle size={25}/>
          </span>

          <span className="text-2xl font-bold tracking-tight">
            ecoLoop<span className="text-[#c4ee91]">.</span>
          </span>

        </Link>

        {onClose && (

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-white/10"
          >
            <X size={20}/>
          </button>

        )}

      </div>

      <div className="mt-9 rounded-xl border border-white/10 bg-white/5 p-4">

        <p className="text-[10px] uppercase tracking-widest text-white/50">
          Your workspace
        </p>

        <p className="mt-2 font-semibold capitalize text-[#c4ee91]">
          {role} portal
        </p>

      </div>

      <p className="mb-4 mt-9 px-3 text-[10px] font-semibold uppercase tracking-widest text-white/45">
        Main navigation
      </p>

      <nav aria-label="Dashboard navigation" className="space-y-2">

        {links.map(({ label, href, icon: Icon }) => (

          <Link
            key={href}
            href={href}
            onClick={onClose}
            aria-current={isActive(href) ? "page" : undefined}
            className={`eco-sidebar-link group ${
              isActive(href)
                ? "eco-sidebar-active"
                : ""
            }`}
          >

            <Icon size={19} strokeWidth={1.8}/>

            <span className="flex-1">{label}</span>

            {isActive(href) && <ChevronRight size={15}/>}

          </Link>

        ))}

      </nav>

      <div className="mt-auto space-y-3 pt-10">

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">

          <Recycle size={26} className="text-[#c4ee91]"/>

          <p className="mt-4 text-sm font-semibold">
            Small actions.
            <br/>
            Big impact.
          </p>

          <p className="mt-2 text-xs leading-5 text-white/60">
            Together for a circular future.
          </p>

        </div>

        <Link
          href="/"
          onClick={onClose}
          className="eco-sidebar-link"
        >
          <ArrowUpRight size={18}/>
          Visit website
        </Link>

        <button
          type="button"
          onClick={logout}
          disabled={busy}
          className="eco-sidebar-link w-full text-left disabled:opacity-50"
        >
          <LogOut size={18}/>
          {busy ? "Signing out..." : "Sign out"}
        </button>

      </div>

    </aside>
  );
}
