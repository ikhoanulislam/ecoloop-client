import Link from "next/link";
import { Wallet, CreditCard, Receipt } from "lucide-react";

import { demoRequests } from "@/data/demo-requests";
import StatCard from "@/components/dashboard/stat-card";
import EmptyState from "@/components/dashboard/empty-state";

export default function PaymentsPage() {
  const paid = demoRequests.filter(r => r.paymentStatus === "PAID");

  const outstanding = demoRequests.filter(
    r => r.status === "AWAITING_PAYMENT" &&
      r.paymentStatus !== "PAID" &&
      r.finalFee !== undefined
  );

  const totalPaid = paid.reduce(
    (sum, r) => sum + (r.finalFee ?? 0), 0
  );

  const totalDue = outstanding.reduce(
    (sum, r) => sum + (r.finalFee ?? 0), 0
  );

  const hasPreviewData = demoRequests.length > 0;

  return (
    <div className="space-y-8">

      <div>
        <h2 className="text-3xl font-bold">Payments</h2>
        <p className="mt-2 text-slate-500">
          Manage collection fees and payment history.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Paid"
          value={hasPreviewData ? `BDT ${totalPaid}` : "--"}
          icon={Wallet}
        />

        <StatCard
          label="Outstanding"
          value={hasPreviewData ? `BDT ${totalDue}` : "--"}
          icon={CreditCard}
        />

        <StatCard
          label="Paid Requests"
          value={hasPreviewData ? paid.length : "--"}
          icon={Receipt}
        />
      </div>

      <section>
        <h3 className="mb-5 text-xl font-bold">Outstanding payments</h3>

        {outstanding.length === 0 ? (
          <EmptyState
            title="No outstanding records available"
            description="Collection fees will appear here after the payment service is connected."
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {outstanding.map(request => (
              <article key={request.id} className="rounded-2xl border bg-white p-6">
                <div className="flex justify-between">
                  <p className="font-bold">{request.id}</p>

                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-800">
                    {request.paymentStatus}
                  </span>
                </div>

                <p className="mt-4 text-sm text-slate-500">
                  {request.items.map(i => i.categoryName).join(", ")}
                </p>

                <p className="mt-3 text-3xl font-bold text-green-900">
                  BDT {request.finalFee?.toFixed(2)}
                </p>

                <Link
                  href={`/dashboard/requests/${request.id}`}
                  className="mt-6 block rounded-xl bg-[#14532d] py-3 text-center font-semibold text-white"
                >
                  View Payment Details
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section>
        <h3 className="mb-5 text-xl font-bold">Payment history</h3>

        {paid.length === 0 ? (
          <EmptyState
            title="No payment records available"
            description="Verified payments will appear here."
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border bg-white">
            <table className="w-full min-w-[500px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  {["Request", "Amount", "Status", "Details"].map(h => (
                    <th key={h} className="p-5">{h}</th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y">
                {paid.map(request => (
                  <tr key={request.id}>
                    <td className="p-5 font-semibold">{request.id}</td>
                    <td className="p-5">BDT {request.finalFee}</td>
                    <td className="p-5 text-green-700">Paid</td>
                    <td className="p-5">
                      <Link
                        href={`/dashboard/requests/${request.id}`}
                        className="font-semibold text-green-800"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
