"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import DashboardSidebar from "./sidebar";
import DashboardHeader from "./header";

import type { UserRole } from "@/types/auth";

type Props = {
  children: ReactNode;
  role: UserRole;
  name?: string;
  userId?: string;
};

export default function DashboardShell({
  children,
  role,
  name,
  userId
}: Props) {

  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };

  }, []);

  return (
    <div className="min-h-dvh bg-[#f1f3ed] text-[#10221b]">

      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        <DashboardSidebar role={role}/>
      </div>

      <AnimatePresence>

        {open && (

          <div className="fixed inset-0 z-[70] lg:hidden">

            <motion.button
              type="button"
              aria-label="Close navigation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : .2 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-black/40"
            />

            <motion.div
              initial={reduced ? false : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: reduced ? 0 : .25 }}
              className="relative h-full w-64"
            >

              <DashboardSidebar
                role={role}
                onClose={() => setOpen(false)}
              />

            </motion.div>

          </div>

        )}

      </AnimatePresence>

      <div className="min-w-0 lg:pl-64">

        <DashboardHeader
          role={role}
          name={name}
          userId={userId}
          onMenuClick={() => setOpen(true)}
        />

        <main className="dashboard-workspace eco-saas-workspace mx-auto min-h-[calc(100dvh-76px)] max-w-[1600px] p-4 md:p-8">

          {children}

        </main>

      </div>

    </div>
  );
}
