import { notFound } from "next/navigation";
import { demoRequests } from "@/data/demo-requests";
import RequestDetails from "@/components/customer/request-details";

export default async function RequestDetailsPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const request = demoRequests.find(item => item.id === id);

  if (!request) notFound();

  return <RequestDetails request={request} />;
}
