export type UserRole = "customer" | "operator" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
}

export function getDashboardRoute(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin/dashboard";

    case "operator":
      return "/operator/dashboard";

    case "customer":
      return "/dashboard";
  }
}
