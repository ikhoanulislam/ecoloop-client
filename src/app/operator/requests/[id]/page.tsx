import { notFound } from "next/navigation";
import { operatorRequests } from "@/data/operator-requests";
import OperatorRequestDetails from "@/components/operator/operator-request-details";

export default async function OperatorRequestPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const request = operatorRequests.find(item => item.id === id);

  if (!request) notFound();

  return <OperatorRequestDetails request={request} />;
}
