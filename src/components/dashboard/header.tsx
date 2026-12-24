"use client";

import { useState } from "react";
import { Menu, Bell, UserRound } from "lucide-react";
import { usePathname } from "next/navigation";

import { dashboardNavigation } from "@/features/dashboard/navigation";
import type { UserRole } from "@/types/auth";

interface HeaderProps {
  role: UserRole;
  name?: string;
  onMenuClick: () => void;
}

export default function DashboardHeader({
  role,
  name,
  onMenuClick
}: HeaderProps) {
  const pathname = usePathname();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const page = [...dashboardNavigation[role]]
    .sort((a, b) => b.href.length - a.href.length)
    .find(item =>
      pathname === item.href ||
      pathname.startsWith(`${item.href}/`)
    );

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 lg:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div>
          <p className="text-xs capitalize text-slate-500">
            {role} workspace
          </p>
          <h1 className="text-xl font-bold">
            {page?.label || "Dashboard"}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            className="rounded-xl border border-slate-200 p-3 hover:bg-slate-50"
          >
            <Bell size={20} />
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-14 w-64 rounded-2xl border bg-white p-5 shadow-xl sm:w-80">
              <h2 className="font-bold">Notifications</h2>
              <p className="mt-4 text-sm leading-6 text-slate-500">
                Notifications will appear here after the service is connected.
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-green-900">
            <UserRound size={22} />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold">{name || "Workspace"}</p>
            <p className="text-xs capitalize text-slate-500">{role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
