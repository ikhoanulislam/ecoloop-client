"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, ShieldAlert } from "lucide-react";
import Link from "next/link";

import { authClient } from "@/lib/auth-client";
import {
  getDashboardRoute,
  type UserRole
} from "@/types/auth";

import DashboardShell from "./dashboard-shell";

interface RoleGuardProps {
  role: UserRole;
  children: ReactNode;
}

function SessionGuard({ role, children }: RoleGuardProps) {
  const router = useRouter();
  const { data, isPending, error } = authClient.useSession();

  const user = data?.user as
    | { id?: string; name?: string; role?: unknown }
    | undefined;

  const actualRole = user?.role;

  useEffect(() => {
    if (isPending || error) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (
      actualRole === "customer" ||
      actualRole === "operator" ||
      actualRole === "admin"
    ) {
      if (actualRole !== role) {
        router.replace(getDashboardRoute(actualRole));
      }
    }
  }, [isPending, error, user, actualRole, role, router]);

  if (error || (!isPending && user &&
      actualRole !== "customer" &&
      actualRole !== "operator" &&
      actualRole !== "admin")) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-green-50 p-6 text-center">
        <ShieldAlert size={48} className="text-green-800" />
        <h1 className="text-2xl font-bold">Unable to verify access</h1>
        <p className="text-slate-600">
          Check your connection or sign in again.
        </p>
        <Link href="/login" className="font-bold text-green-800">
          Return to Login
        </Link>
      </main>
    );
  }

  if (isPending || !user || actualRole !== role) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-green-50">
        <LoaderCircle size={40} className="animate-spin text-green-800" />
        <p className="text-sm text-slate-600">
          Verifying workspace access...
        </p>
      </main>
    );
  }

  return (
    <DashboardShell role={role} name={user.name} userId={user.id}>
      {children}
    </DashboardShell>
  );
}

export default function RoleGuard(props: RoleGuardProps) {
  const preview =
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_DASHBOARD_PREVIEW === "true";

  if (preview) {
    return (
      <DashboardShell role={props.role} name="Design Preview">
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-900">
          Development preview only. Authentication and live data are not connected.
        </div>
        {props.children}
      </DashboardShell>
    );
  }

  return <SessionGuard {...props} />;
}
