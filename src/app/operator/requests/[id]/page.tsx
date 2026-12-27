import { Suspense } from "react";

import LiveOperatorRequestDetails from "@/components/operator/live-operator-request-details";

async function RequestContent({
  params
}: {
  params: Promise<{ id: string }>;
}) {

  const { id } = await params;

  return <LiveOperatorRequestDetails id={id}/>;
}

export default function Page({
  params
}: {
  params: Promise<{ id: string }>;
}) {

  return (
    <Suspense fallback={
      <div className="h-72 animate-pulse rounded-2xl bg-slate-100"/>
    }>
      <RequestContent params={params}/>
    </Suspense>
  );
}
