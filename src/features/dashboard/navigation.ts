import {
  LayoutDashboard,
  Bell,
  Truck,
  ClipboardList,
  Wallet,
  UserRound,
  Recycle,
  Layers3,
  Users,
  MapPin,
  type LucideIcon
} from "lucide-react";

import type { UserRole } from "@/types/auth";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const dashboardNavigation: Record<
  UserRole,
  DashboardNavItem[]
> = {
  customer: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Request Pickup", href: "/dashboard/request-pickup", icon: Truck },
    { label: "My Requests", href: "/dashboard/requests", icon: ClipboardList },
    { label: "Payments", href: "/dashboard/payments", icon: Wallet },
    { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
    { label: "My Profile", href: "/dashboard/profile", icon: UserRound },
  ],

  operator: [
    { label: "Overview", href: "/operator/dashboard", icon: LayoutDashboard },
    { label: "Assigned Requests", href: "/operator/requests", icon: ClipboardList },
    { label: "Recycling", href: "/operator/recycling", icon: Recycle },
    { label: "Notifications", href: "/operator/notifications", icon: Bell },
  ],

  admin: [
    { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "All Requests", href: "/admin/requests", icon: ClipboardList },
    { label: "Waste Categories", href: "/admin/categories", icon: Layers3 },
    { label: "Operators", href: "/admin/operators", icon: Users },
    { label: "Service Areas", href: "/admin/areas", icon: MapPin },
    { label: "Notifications", href: "/admin/notifications", icon: Bell },
  ],
};
