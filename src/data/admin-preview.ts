import type {
  AdminCategory,
  Operator,
  ServiceArea,
  RecyclingCenter
} from "@/types/admin";

import { demoCategories } from "@/data/waste-categories";

export const adminPreview =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_DASHBOARD_PREVIEW === "true";

export const adminCategories: AdminCategory[] =
  adminPreview ? demoCategories : [];

export const serviceAreas: ServiceArea[] = adminPreview ? [
  {
    id: "area-01",
    name: "Central Service Area",
    city: "Khulna",
    description: "Development preview service area",
    active: true,
  },
  {
    id: "area-02",
    name: "Northern Service Area",
    city: "Khulna",
    description: "Development preview service area",
    active: true,
  },
] : [];

export const operators: Operator[] = adminPreview ? [
  {
    id: "operator-01",
    name: "Demo Operator",
    email: "operator@example.com",
    phone: "",
    areaId: "area-01",
    active: true,
  },
  {
    id: "operator-02",
    name: "Demo Operator Two",
    email: "operator2@example.com",
    phone: "",
    areaId: "area-02",
    active: true,
  },
] : [];

export const recyclingCenters: RecyclingCenter[] = adminPreview ? [
  {
    id: "center-01",
    name: "Demo Material Recovery Center",
    address: "Example center address",
    areaId: "area-01",
    active: true,
  },
] : [];
