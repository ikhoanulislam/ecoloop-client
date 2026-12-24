export type RequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

const statusStyles: Record<RequestStatus, string> = {
  REQUESTED: "bg-slate-100 text-slate-700",
  APPROVED: "bg-blue-100 text-blue-700",
  SCHEDULED: "bg-indigo-100 text-indigo-700",
  COLLECTED: "bg-teal-100 text-teal-700",
  AWAITING_PAYMENT: "bg-amber-100 text-amber-800",
  PAID: "bg-green-100 text-green-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-red-100 text-red-700",
  CANCELLED: "bg-slate-100 text-slate-600",
};

export default function StatusBadge({
  status
}: {
  status: RequestStatus;
}) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[status]}`}>
      {status.toLowerCase().replaceAll("_", " ")}
    </span>
  );
}
