"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { getDashboardRoute } from "@/types/auth";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    async function redirectUser() {
      try {
        const { data, error } = await authClient.getSession();

        if (cancelled) return;

        if (error || !data?.user) {
          router.replace("/login");
          return;
        }

        const user = data.user as typeof data.user & {
          role?: unknown;
        };

        const role = user.role;

        if (
          role !== "customer" &&
          role !== "operator" &&
          role !== "admin"
        ) {
          toast.error("Unable to verify your account role.");
          router.replace("/login");
          return;
        }

        router.replace(getDashboardRoute(role));
      } catch {
        if (!cancelled) {
          toast.error("Unable to verify your session.");
          router.replace("/login");
        }
      }
    }

    void redirectUser();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#edf4ea]">
      <LoaderCircle size={44} className="animate-spin text-green-800" />
      <h1 className="text-xl font-bold text-green-900">
        Preparing your workspace...
      </h1>
      <p className="text-sm text-slate-600">
        Verifying your account.
      </p>
    </main>
  );
}
