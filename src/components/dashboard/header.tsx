"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  Bell,
  Menu,
  ChevronRight,
  UserRound
} from "lucide-react";

import { dashboardNavigation } from "@/features/dashboard/navigation";
import type { UserRole } from "@/types/auth";

type Props = {
  role: UserRole;
  name?: string;
  onMenuClick: () => void;
};

export default function DashboardHeader({
  role,
  name,
  onMenuClick
}: Props) {

  const pathname = usePathname();
  const [notifications, setNotifications] = useState(false);

  const current = [...dashboardNavigation[role]]
    .sort((a, b) => b.href.length - a.href.length)
    .find(item =>
      pathname === item.href ||
      pathname.startsWith(`${item.href}/`)
    );

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-4 border-b border-[#dce5dc] bg-white/95 px-4 backdrop-blur-xl md:px-8">

      <div className="flex min-w-0 items-center gap-3">

        <button
          type="button"
          aria-label="Open navigation"
          onClick={onMenuClick}
          className="rounded-lg border p-2.5 lg:hidden"
        >
          <Menu size={21}/>
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">

          <span className="hidden capitalize text-slate-400 sm:inline">
            {role} workspace
          </span>

          <ChevronRight size={15} className="hidden text-slate-400 sm:block"/>

          <span className="truncate font-semibold text-[#123b2b]">
            {current?.label ?? "Overview"}
          </span>

        </div>

      </div>

      <div className="flex shrink-0 items-center gap-3 md:gap-5">

        <div className="relative">

          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notifications}
            onClick={() => setNotifications(v => !v)}
            onKeyDown={event => {
              if (event.key === "Escape") setNotifications(false);
            }}
            className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 text-[#123b2b]"
          >
            <Bell size={20}/>
          </button>

          {notifications && (

            <div className="absolute right-0 top-full mt-3 w-64 rounded-2xl border bg-white p-5 shadow-xl">

              <p className="font-semibold">Notifications</p>

              <p className="mt-4 text-sm leading-6 text-slate-500">
                Live notifications are not connected yet.
              </p>

            </div>

          )}

        </div>

        {role === "customer" ? (

          <Link
            href="/dashboard/profile"
            className="flex items-center gap-3"
          >

            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#e4efdf] text-[#123b2b]">
              <UserRound size={21}/>
            </span>

            <div className="hidden md:block">

              <p className="max-w-32 truncate text-sm font-semibold">
                {name || "Customer"}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Customer account
              </p>

            </div>

          </Link>

        ) : (

          <div className="flex items-center gap-3">

            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#e4efdf] text-[#123b2b]">
              <UserRound size={21}/>
            </span>

            <div className="hidden md:block">

              <p className="max-w-32 truncate text-sm font-semibold capitalize">
                {name || role}
              </p>

              <p className="mt-1 text-xs capitalize text-slate-500">
                {role} account
              </p>

            </div>

          </div>

        )}

      </div>

    </header>
  );
}
