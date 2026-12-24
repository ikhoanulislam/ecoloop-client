"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Recycle,
  LogOut,
  ArrowUpRight,
  X
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { dashboardNavigation } from "@/features/dashboard/navigation";
import type { UserRole } from "@/types/auth";

interface SidebarProps {
  role: UserRole;
  onClose?: () => void;
}

export default function DashboardSidebar({
  role,
  onClose
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    try {
      const result = await authClient.signOut();

      if (result.error) {
        toast.error("Unable to sign out.");
        return;
      }

      toast.success("Signed out successfully");
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Unable to connect to authentication server.");
    }
  }

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-[#14532d] p-5 text-white">
      <div className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 text-2xl font-bold">
          <Recycle size={32} />
          EcoLoop.
        </Link>

        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden"
          >
            <X size={24} />
          </button>
        )}
      </div>

      <p className="mb-4 mt-12 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-green-200">
        {role} workspace
      </p>

      <nav className="space-y-2">
        {dashboardNavigation[role].map(({ label, href, icon: Icon }) => {
          const isOverview = label === "Overview";

          const active = isOverview
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium transition ${
                active
                  ? "bg-white/15 text-white"
                  : "text-green-100 hover:bg-white/10"
              }`}
            >
              <Icon size={19} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-2 border-t border-white/15 pt-5">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-white/10"
        >
          <ArrowUpRight size={19} />
          Visit Website
        </Link>

        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-white/10"
        >
          <LogOut size={19} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
