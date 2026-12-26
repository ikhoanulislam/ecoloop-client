"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  UserRound,
  X
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion
} from "motion/react";
import { toast } from "sonner";

import Logo from "@/components/layout/logo";
import { authClient } from "@/lib/auth-client";
import {
  getDashboardRoute,
  type UserRole
} from "@/types/auth";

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

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const role = (user as { role?: string } | undefined)?.role;

  const validRole =
    role === "admin" ||
    role === "operator" ||
    role === "customer";

  const dashboard = validRole
    ? getDashboardRoute(role as UserRole)
    : null;

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {

    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };

  }, []);

  useEffect(() => {

    const closeOnEscape = (event: KeyboardEvent) => {

      if (event.key === "Escape") {
        setMobileOpen(false);
        setProfileOpen(false);
      }

    };

    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("keydown", closeOnEscape);
    };

  }, []);

  function closeMenus() {
    setMobileOpen(false);
    setProfileOpen(false);
  }

  function isActive(href: string) {
    return href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);
  }

  async function logout() {

    if (loggingOut) return;

    setLoggingOut(true);

    try {

      const result = await authClient.signOut();

      if (result.error) {
        throw new Error("Logout failed");
      }

      closeMenus();
      toast.success("Signed out successfully");

      router.replace("/login");
      router.refresh();

    } catch {

      toast.error("Unable to sign out. Please try again.");

    } finally {

      setLoggingOut(false);

    }

  }

  return (
    <header className="sticky top-0 z-50">

      <div className="hidden bg-[#123b2b] text-white md:block">

        <div className="pro-container flex h-9 items-center justify-between text-[11px]">

          <div className="flex items-center gap-2">
            <Leaf size={14} className="text-[#c4ee91]"/>
            Building a cleaner, greener tomorrow.
          </div>

          <Link
            href="/contact"
            className="transition-colors hover:text-[#c4ee91]"
          >
            Contact us
          </Link>

        </div>

      </div>

      <div className={`eco-premium-nav ${
        scrolled ? "eco-nav-scrolled" : ""
      }`}>

        <div className="pro-container flex h-[76px] items-center justify-between gap-6">

          <Logo/>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-8 lg:flex"
          >

            {links.map((link) => (

              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`relative py-7 text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "text-[#123b2b]"
                    : "text-slate-600 hover:text-[#123b2b]"
                }`}
              >

                {link.label}

                {isActive(link.href) && (

                  <motion.span
                    layoutId={reduced ? undefined : "eco-nav-active"}
                    className="absolute inset-x-0 bottom-4 h-[2px] rounded-full bg-[#28724d]"
                    transition={{ duration: reduced ? 0 : 0.3 }}
                  />

                )}

              </Link>

            ))}

          </nav>

          <div className="hidden items-center gap-4 lg:flex">

            {isPending ? (

              <div
                role="status"
                aria-label="Loading account"
                className="h-10 w-28 animate-pulse rounded-lg bg-slate-100 motion-reduce:animate-none"
              />

            ) : user ? (

              <>

                {dashboard && (

                  <Link
                    href={dashboard}
                    className="flex items-center gap-2 text-sm font-semibold text-[#123b2b]"
                  >
                    <LayoutDashboard size={17}/>
                    Dashboard
                  </Link>

                )}

                <div className="relative">

                  <button
                    type="button"
                    aria-expanded={profileOpen}
                    aria-controls="eco-profile-panel"
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 rounded-full border border-slate-200 p-1.5 pr-3"
                  >

                    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#e4efdf] font-bold text-[#123b2b]">
                      {user.name?.charAt(0).toUpperCase() || "U"}
                    </span>

                    <ChevronDown size={15}/>

                  </button>

                  <AnimatePresence>

                    {profileOpen && (

                      <>

                        <button
                          aria-label="Close profile panel"
                          className="fixed inset-0 z-10 cursor-default"
                          onClick={() => setProfileOpen(false)}
                        />

                        <motion.div
                          id="eco-profile-panel"
                          initial={reduced ? false : {opacity:0,y:8}}
                          animate={{opacity:1,y:0}}
                          exit={{opacity:0}}
                          className="absolute right-0 top-full z-20 mt-4 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
                        >

                          <div className="border-b border-slate-100 p-5">

                            <p className="truncate font-semibold">
                              {user.name}
                            </p>

                            <p className="mt-1 truncate text-xs text-slate-500">
                              {user.email}
                            </p>

                            <p className="mt-2 text-xs capitalize text-[#28724d]">
                              {validRole ? role : "Account"}
                            </p>

                          </div>

                          <div className="space-y-1 p-2">

                            {role === "customer" && (

                              <Link
                                href="/dashboard/profile"
                                onClick={closeMenus}
                                className="flex items-center gap-3 rounded-lg p-3 text-sm hover:bg-slate-50"
                              >
                                <UserRound size={17}/>
                                My Profile
                              </Link>

                            )}

                            {dashboard && (

                              <Link
                                href={dashboard}
                                onClick={closeMenus}
                                className="flex items-center gap-3 rounded-lg p-3 text-sm hover:bg-slate-50"
                              >
                                <LayoutDashboard size={17}/>
                                Dashboard
                              </Link>

                            )}

                            <button
                              onClick={logout}
                              disabled={loggingOut}
                              className="flex w-full items-center gap-3 rounded-lg p-3 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              <LogOut size={17}/>
                              {loggingOut ? "Signing out..." : "Sign out"}
                            </button>

                          </div>

                        </motion.div>

                      </>

                    )}

                  </AnimatePresence>

                </div>

              </>

            ) : (

              <>

                <Link
                  href="/login"
                  className="text-sm font-semibold text-[#123b2b]"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="eco-nav-cta"
                >
                  Get started
                  <ArrowUpRight size={17}/>
                </Link>

              </>

            )}

          </div>

          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            aria-controls="eco-mobile-navigation"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="grid h-11 w-11 place-items-center rounded-lg border border-slate-200 text-[#123b2b] lg:hidden"
          >

            {mobileOpen ? <X size={23}/> : <Menu size={23}/>}

          </button>

        </div>

        <AnimatePresence>

          {mobileOpen && (

            <motion.nav
              id="eco-mobile-navigation"
              aria-label="Mobile navigation"
              initial={reduced ? false : {opacity:0,y:-8}}
              animate={{opacity:1,y:0}}
              exit={{opacity:0,y:reduced?0:-8}}
              className="max-h-[75dvh] overflow-y-auto border-t border-slate-100 bg-white lg:hidden"
            >

              <div className="pro-container space-y-2 py-5">

                {links.map(link => (

                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenus}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`block rounded-lg px-4 py-3.5 text-sm font-medium ${
                      isActive(link.href)
                        ? "bg-[#e4efdf] text-[#123b2b]"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {link.label}
                  </Link>

                ))}

                <div className="space-y-3 border-t border-slate-100 pt-4">

                  {isPending ? (

                    <p role="status" className="p-3 text-sm text-slate-500">
                      Loading account...
                    </p>

                  ) : user ? (

                    <>

                      <p className="truncate px-4 text-sm font-semibold">
                        {user.name}
                      </p>

                      {dashboard && (

                        <Link
                          href={dashboard}
                          onClick={closeMenus}
                          className="eco-nav-cta flex w-full justify-center"
                        >
                          Dashboard
                          <ArrowUpRight size={17}/>
                        </Link>

                      )}

                      {role === "customer" && (

                        <Link
                          href="/dashboard/profile"
                          onClick={closeMenus}
                          className="block rounded-lg border p-3 text-center text-sm"
                        >
                          My Profile
                        </Link>

                      )}

                      <button
                        onClick={logout}
                        disabled={loggingOut}
                        className="w-full rounded-lg border border-red-200 p-3 text-sm text-red-600 disabled:opacity-50"
                      >
                        {loggingOut ? "Signing out..." : "Sign out"}
                      </button>

                    </>

                  ) : (

                    <>

                      <Link
                        href="/login"
                        onClick={closeMenus}
                        className="block rounded-lg border p-3 text-center text-sm font-semibold"
                      >
                        Login
                      </Link>

                      <Link
                        href="/register"
                        onClick={closeMenus}
                        className="eco-nav-cta flex w-full justify-center"
                      >
                        Get started
                        <ArrowUpRight size={17}/>
                      </Link>

                    </>

                  )}

                </div>

              </div>

            </motion.nav>

          )}

        </AnimatePresence>

      </div>

    </header>
  );
}
