import type { Metadata } from "next";
import RequestTable from "@/components/customer/request-table";

export const metadata: Metadata = {
  title: "My Requests",
};

export default function MyRequestsPage() {
  return <RequestTable />;
}
