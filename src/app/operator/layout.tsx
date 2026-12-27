import type { ReactNode } from "react";
import RoleGuard from "@/components/dashboard/role-guard";

export default function OperatorLayout({
  children
}: {
  children: ReactNode;
}) {
  return <RoleGuard role="operator">{children}</RoleGuard>;
}

export const instant = false;

