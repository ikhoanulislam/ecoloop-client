import LiveRequestDetails from "@/components/customer/live-request-details";

export default async function RequestDetailsPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <LiveRequestDetails id={id} />;
}
