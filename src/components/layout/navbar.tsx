"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight, Leaf, Menu, X,
  UserCircle, LayoutDashboard, LogOut
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { authClient } from "@/lib/auth-client";
import Logo from "./logo";
import { toast } from "sonner";

const links = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Categories", href: "/waste-categories" }
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const role = (user as { role?: string } | undefined)?.role;

  const dashboard =
    role === "admin" ? "/admin/dashboard" :
    role === "operator" ? "/operator/dashboard" :
    "/dashboard";

  async function logout() {
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error(result.error.message);
      setOpen(false);
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Unable to sign out. Please try again.");
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">

      <div className="hidden bg-[#123b2b] text-white md:block">
        <div className="corp-container flex items-center justify-between py-2 text-xs">
          <span className="flex items-center gap-2">
            <Leaf size={14} className="text-[#c4ee91]" />
            Collect. Recycle. Renew.
          </span>
          <span className="text-white/70">
            Building a sustainable future
          </span>
        </div>
      </div>

      <div className="corp-container flex h-20 items-center justify-between gap-6">

        <Logo />

        <nav className="hidden items-center gap-8 lg:flex">
          {links.map(link => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={`text-sm font-medium ${
                pathname === link.href
                  ? "text-green-800"
                  : "text-slate-600 hover:text-green-800"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          {!isPending && (
            user ? (
              <>
                <Link
                  href={dashboard}
                  className="corp-button corp-dark"
                >
                  Dashboard
                  <LayoutDashboard size={17} />
                </Link>

                <details className="relative">
                  <summary className="flex cursor-pointer list-none items-center gap-2 text-green-950">
                    <UserCircle size={27} />
                    <span className="max-w-28 truncate text-sm font-medium">
                      {user.name}
                    </span>
                  </summary>

                  <div className="absolute right-0 top-10 w-56 rounded-lg border bg-white p-4 shadow-xl">
                    <p className="truncate text-sm font-semibold">
                      {user.name}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {user.email}
                    </p>
                    {role === "customer" && (
                      <Link href="/dashboard/profile" className="mt-4 block text-sm">
                        My Profile
                      </Link>
                    )}
                    <button
                      onClick={logout}
                      className="mt-4 flex items-center gap-2 text-sm text-red-600"
                    >
                      <LogOut size={16} /> Sign out
                    </button>
                  </div>
                </details>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm font-semibold">
                  Log in
                </Link>
                <Link href="/register" className="corp-button corp-dark">
                  Get started
                  <ArrowUpRight size={18} />
                </Link>
              </>
            )
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          className="rounded-md border p-3 text-green-950 lg:hidden"
        >
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>

      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : .2 }}
            className="border-t bg-white p-6 lg:hidden"
          >
            <nav className="space-y-2">
              {links.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block border-b py-3 font-medium text-green-950"
                >
                  {link.label}
                </Link>
              ))}

              {!isPending && (
                user ? (
                  <>
                    <Link
                      href={dashboard}
                      onClick={() => setOpen(false)}
                      className="corp-button corp-dark mt-4 w-full"
                    >
                      Dashboard
                    </Link>
                    {role === "customer" && (
                      <Link href="/dashboard/profile" onClick={() => setOpen(false)} className="block py-3">
                        My Profile
                      </Link>
                    )}
                    <button onClick={logout} className="w-full py-3 text-red-600">
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setOpen(false)} className="block py-3">
                      Log in
                    </Link>
                    <Link href="/register" onClick={() => setOpen(false)} className="corp-button corp-dark w-full">
                      Get started
                    </Link>
                  </>
                )
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

    </header>
  );
}
