import type { ReactNode } from "react";
import RoleGuard from "@/components/dashboard/role-guard";

export default function CustomerLayout({
  children
}: {
  children: ReactNode;
}) {
  return <RoleGuard role="customer">{children}</RoleGuard>;
}

export const instant = false;

