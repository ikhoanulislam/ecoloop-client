import type { Metadata } from "next";
import PickupWizard from "@/components/customer/pickup-wizard";

export const metadata: Metadata = {
  title: "Request Waste Pickup",
};

export default function RequestPickupPage() {
  return <PickupWizard />;
}
