"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { UserRole } from "@/types/auth";
import DashboardSidebar from "./sidebar";
import DashboardHeader from "./header";

export default function DashboardShell({
  children,
  role,
  name,
}: {
  children: ReactNode;
  role: UserRole;
  name?: string;
}) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();

  return (
    <div className="min-h-screen bg-[#f5f7f4] text-[#10221b]">

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <DashboardSidebar role={role} />
      </aside>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">

            <motion.button
              aria-label="Close dashboard navigation"
              onClick={() => setOpen(false)}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40"
            />

            <motion.aside
              initial={reduced ? false : { x: -280 }}
              animate={{ x: 0 }}
              exit={reduced ? { opacity: 0 } : { x: -280 }}
              transition={{ duration: reduced ? 0 : .25 }}
              className="relative h-full w-64 shadow-2xl"
            >
              <DashboardSidebar
                role={role}
                onClose={() => setOpen(false)}
              />
            </motion.aside>

          </div>
        )}
      </AnimatePresence>

      <div className="min-w-0 lg:pl-64">

        <DashboardHeader
          role={role}
          name={name}
          onMenuClick={() => setOpen(true)}
        />

        <main className="dashboard-workspace mx-auto min-w-0 max-w-[1600px] p-4 sm:p-6 xl:p-8">
          {children}
        </main>

      </div>

    </div>
  );
}
