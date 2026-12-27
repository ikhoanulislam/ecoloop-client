import type { ReactNode } from "react";
import RoleGuard from "@/components/dashboard/role-guard";

export default function AdminLayout({
  children
}: {
  children: ReactNode;
}) {
  return <RoleGuard role="admin">{children}</RoleGuard>;
}

export const instant = false;

