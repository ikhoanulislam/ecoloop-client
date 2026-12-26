import type { Metadata } from "next";
import PickupWizard from "@/components/customer/pickup-wizard";

export const metadata: Metadata = {
  title: "Request Waste Pickup | EcoLoop",
  description: "Schedule a convenient waste collection."
};

export default function RequestPickupPage() {

  return <PickupWizard/>;

}
