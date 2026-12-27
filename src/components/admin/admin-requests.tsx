"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";

import {
  Search,
  ClipboardCheck,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  CalendarDays,
  Truck,
  X
} from "lucide-react";

import StatusBadge from "@/components/dashboard/status-badge";

import {
  getAdminRequests,
  getAdminRequest,
  approveRequest,
  rejectRequest,
  reassignRequest
} from "@/features/requests/admin-request.api";

import { getOperators } from "@/features/operators/operator.api";

import type { Operator } from "@/features/operators/operator.types";

import type {
  WasteRequest,
  RequestQuery,
  RequestStatus
} from "@/features/requests/request.types";

const statuses = [
  "all",
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "REJECTED",
  "CANCELLED"
] as const;

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-green-700 disabled:opacity-50";

function money(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2
  }).format(value);
}

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function AdminRequests() {

  const [requests, setRequests] = useState<WasteRequest[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [status, setStatus] =
    useState<RequestStatus | "all">("all");

  const [sort, setSort] =
    useState<NonNullable<RequestQuery["sort"]>>("newest");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedId, setSelectedId] = useState("");
  const [selected, setSelected] = useState<WasteRequest | null>(null);

  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const [operatorsLoading, setOperatorsLoading] = useState(true);
  const [operatorsError, setOperatorsError] = useState("");

  const [operatorId, setOperatorId] = useState("");
  const [note, setNote] = useState("");
  const [reason, setReason] = useState("");

  const [busy, setBusy] = useState(false);
  const actionLock = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {

    let cancelled = false;

    setLoading(true);
    setError("");

    getAdminRequests({
      search: debouncedSearch,
      status,
      sort,
      page,
      limit: 8
    })
      .then(result => {

        if (cancelled) return;

        const pages = Math.max(
          1,
          result.pagination.totalPages
        );

        if (page > pages) {
          setPage(pages);
          return;
        }

        setRequests(result.data);
        setTotal(result.pagination.total);
        setTotalPages(pages);
      })
      .catch(error => {
        if (!cancelled) {
          setError(errorMessage(error));
          setRequests([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };

  }, [debouncedSearch, status, sort, page, revision]);

  useEffect(() => {

    let cancelled = false;

    async function loadOperators() {

      setOperatorsLoading(true);
      setOperatorsError("");

      try {

        const first = await getOperators({
          page: 1,
          limit: 100,
          status: "active",
          sort: "name"
        });

        const all = [...first.data];

        for (
          let current = 2;
          current <= first.pagination.totalPages;
          current++
        ) {

          if (cancelled) return;

          const result = await getOperators({
            page: current,
            limit: 100,
            status: "active",
            sort: "name"
          });

          all.push(...result.data);
        }

        if (!cancelled) {
          setOperators(
            Array.from(
              new Map(
                all
                  .filter(item => item.active !== false)
                  .map(item => [item._id, item])
              ).values()
            )
          );
        }

      } catch (error) {

        if (!cancelled) {
          setOperators([]);
          setOperatorsError(errorMessage(error));
        }

      } finally {

        if (!cancelled) {
          setOperatorsLoading(false);
        }
      }
    }

    void loadOperators();

    return () => {
      cancelled = true;
    };

  }, [revision]);

  useEffect(() => {

    let cancelled = false;

    setSelected(null);
    setDetailError("");

    if (!selectedId) {
      setDetailLoading(false);
      return;
    }

    setDetailLoading(true);

    getAdminRequest(selectedId)
      .then(result => {
        if (!cancelled) setSelected(result.data);
      })
      .catch(error => {
        if (!cancelled) setDetailError(errorMessage(error));
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });

    return () => {
      cancelled = true;
    };

  }, [selectedId, revision]);

  function review(id: string) {

    if (actionLock.current) return;

    setSelectedId(id);
    setOperatorId("");
    setNote("");
    setReason("");
  }

  function refresh() {
    if (!actionLock.current) {
      setRevision(value => value + 1);
    }
  }

  const canApprove =
    selected?.status === "REQUESTED" &&
    selected.paymentStatus === "UNPAID";

  const canReassign =
    !!selected &&
    ["APPROVED", "SCHEDULED"].includes(selected.status) &&
    selected.paymentStatus === "UNPAID";

  const canReject =
    !!selected &&
    ["REQUESTED", "APPROVED", "SCHEDULED"].includes(selected.status) &&
    selected.paymentStatus === "UNPAID";

  const eligibleOperators = operators.filter(
    item => !canReassign || item._id !== selected?.operatorId
  );

  async function runAction(
    action: "approve" | "reject" | "reassign"
  ) {

    if (!selected || actionLock.current) return;

    if (action === "approve" && !canApprove) return;
    if (action === "reject" && !canReject) return;
    if (action === "reassign" && !canReassign) return;

    if (action !== "reject") {

      if (
        operatorsLoading ||
        operatorsError ||
        !eligibleOperators.some(item => item._id === operatorId)
      ) {
        toast.error("Select an active operator.");
        return;
      }
    }

    if (action !== "approve" && reason.trim().length < 5) {
      toast.error("Provide a reason of at least 5 characters.");
      return;
    }

    if (!window.confirm(
      `${action.toUpperCase()} request ${selected.requestNumber}?`
    )) return;

    actionLock.current = true;
    setBusy(true);

    try {

      const result =
        action === "approve"
          ? await approveRequest(selected._id, operatorId, note.trim())
          : action === "reject"
          ? await rejectRequest(selected._id, reason.trim())
          : await reassignRequest(selected._id, operatorId, reason.trim());

      setSelected(result.data);

      setRequests(previous =>
        previous.map(item =>
          item._id === result.data._id ? result.data : item
        )
      );

      toast.success(result.message || "Request updated successfully.");

      setOperatorId("");
      setNote("");
      setReason("");

    } catch (error) {

      toast.error(errorMessage(error));

    } finally {

      actionLock.current = false;
      setBusy(false);
      setRevision(value => value + 1);
    }
  }

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-green-800">
            Collection operations
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            Request Management
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Review pickup requests and manage operator assignments.
          </p>
        </div>

        <button
          onClick={refresh}
          disabled={busy || loading}
          className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""}/>
          Refresh
        </button>
      </header>

      <div className="grid items-start gap-5 2xl:grid-cols-[minmax(0,1fr)_400px]">

        <section className="min-w-0 overflow-hidden rounded-2xl border bg-white">

          <div className="space-y-3 border-b p-4 sm:p-5">

            <div className="relative">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>

              <input
                aria-label="Search pickup requests"
                placeholder="Search request, customer or area..."
                value={search}
                maxLength={100}
                disabled={busy}
                onChange={event => setSearch(event.target.value)}
                className={`${field} pl-10`}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">

              <select
                aria-label="Filter status"
                value={status}
                disabled={busy}
                onChange={event => {
                  setStatus(event.target.value as RequestStatus | "all");
                  setPage(1);
                }}
                className={field}
              >
                {statuses.map(item => (
                  <option key={item} value={item}>
                    {item === "all" ? "All statuses" : item.replaceAll("_", " ")}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort requests"
                value={sort}
                disabled={busy}
                onChange={event => {
                  setSort(event.target.value as NonNullable<RequestQuery["sort"]>);
                  setPage(1);
                }}
                className={field}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="fee-high">Highest estimated fee</option>
                <option value="fee-low">Lowest estimated fee</option>
              </select>

            </div>

            {!loading && !error && (
              <p className="text-xs text-slate-500">
                {total} matching requests
              </p>
            )}

          </div>

          {loading ? (
            <div className="space-y-3 p-5" aria-live="polite">
              {Array.from({ length: 5 }, (_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-xl bg-slate-100"/>
              ))}
            </div>
          ) : error ? (
            <div className="p-10 text-center">
              <p className="text-sm text-red-700">{error}</p>
              <button onClick={refresh} className="mt-4 font-semibold text-green-800">
                Try again
              </button>
            </div>
          ) : requests.length === 0 ? (
            <div className="p-12 text-center">
              <ClipboardCheck className="mx-auto mb-3 text-slate-400" size={32}/>
              <p className="font-semibold">No matching requests</p>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">

                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    {["Request", "Customer", "Fee", "Status", "Action"].map(label => (
                      <th key={label} className="p-4 font-semibold">{label}</th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {requests.map(request => (
                    <tr
                      key={request._id}
                      className={selectedId === request._id ? "bg-green-50" : "hover:bg-slate-50"}
                    >

                      <td className="p-4">
                        <p className="max-w-[180px] break-all font-semibold text-green-900">
                          {request.requestNumber}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {request.areaName}, {request.city}
                        </p>
                      </td>

                      <td className="p-4">
                        <p className="font-medium">{request.customerName}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {request.operatorName || "Unassigned"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap p-4">
                        {money(request.finalFee ?? request.estimatedFee)}
                      </td>

                      <td className="p-4">
                        <StatusBadge status={request.status}/>
                      </td>

                      <td className="p-4">
                        <button
                          disabled={busy}
                          onClick={() => review(request._id)}
                          className="rounded-lg bg-green-50 px-3 py-2 font-semibold text-green-900 disabled:opacity-50"
                        >
                          Review
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

          <footer className="flex items-center justify-between gap-3 border-t p-4">

            <p className="text-xs text-slate-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">

              <button
                aria-label="Previous page"
                disabled={page <= 1 || loading || busy || !!error}
                onClick={() => setPage(value => value - 1)}
                className="rounded-lg border p-2 disabled:opacity-30"
              >
                <ChevronLeft size={18}/>
              </button>

              <button
                aria-label="Next page"
                disabled={page >= totalPages || loading || busy || !!error}
                onClick={() => setPage(value => value + 1)}
                className="rounded-lg border p-2 disabled:opacity-30"
              >
                <ChevronRight size={18}/>
              </button>

            </div>

          </footer>

        </section>

        <aside className="min-w-0 rounded-2xl border bg-white p-5">

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ClipboardCheck size={23} className="text-green-800"/>
              <h3 className="text-lg font-bold">Request review</h3>
            </div>

            {selectedId && (
              <button
                aria-label="Close request review"
                disabled={busy}
                onClick={() => setSelectedId("")}
              >
                <X size={19}/>
              </button>
            )}
          </div>

          {detailLoading ? (
            <div className="flex justify-center p-10">
              <Loader2 className="animate-spin text-green-800"/>
            </div>
          ) : detailError ? (
            <div className="py-6">
              <p className="text-sm text-red-700">{detailError}</p>
              <button onClick={refresh} className="mt-3 text-sm font-semibold text-green-800">
                Retry
              </button>
            </div>
          ) : !selected ? (
            <p className="py-10 text-center text-sm text-slate-500">
              Select a request to view its collection details.
            </p>
          ) : (
            <div className="mt-5 space-y-5">

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="break-all text-xs font-semibold text-slate-500">
                  {selected.requestNumber}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">{selected.customerName}</p>
                  <StatusBadge status={selected.status}/>
                </div>

                <p className="mt-4 text-xs text-slate-500">
                  {selected.finalFee !== undefined ? "Final fee" : "Estimated fee"}
                </p>

                <p className="text-2xl font-bold text-green-900">
                  {money(selected.finalFee ?? selected.estimatedFee)}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Payment: {selected.paymentStatus}
                </p>
              </div>

              <div className="space-y-4 text-sm">

                <div className="flex items-start gap-3">
                  <MapPin size={18} className="shrink-0 text-green-800"/>
                  <div>
                    <p className="font-semibold">{selected.areaName}, {selected.city}</p>
                    <p className="mt-1 break-words text-slate-500">{selected.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarDays size={18} className="shrink-0 text-green-800"/>
                  <div>
                    <p className="font-semibold">Preferred collection</p>
                    <p className="text-slate-500">
                      {selected.preferredDate} / {selected.preferredTime}
                    </p>

                    {selected.scheduledDate && (
                      <p className="mt-2 text-green-800">
                        Confirmed: {selected.scheduledDate} / {selected.scheduledTime}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Truck size={18} className="shrink-0 text-green-800"/>
                  <div>
                    <p className="font-semibold">Assigned operator</p>
                    <p className="text-slate-500">
                      {selected.operatorName || "Not assigned"}
                    </p>
                  </div>
                </div>

              </div>

              <section className="space-y-3 border-t pt-5">

                <h4 className="text-sm font-bold">Waste materials</h4>

                {selected.items.map(item => (
                  <div key={item.categoryId} className="rounded-xl border p-3 text-sm">

                    <div className="flex justify-between gap-2">
                      <p className="font-semibold">{item.categoryName}</p>
                      <p className="font-semibold">{item.estimatedWeight} kg</p>
                    </div>

                    <p className="mt-1 text-xs text-slate-500">
                      {money(item.pricePerKg)} / kg
                    </p>

                    {item.actualWeight !== undefined && (
                      <p className="mt-1 text-xs text-green-800">
                        Actual weight: {item.actualWeight} kg
                      </p>
                    )}

                    {item.description && (
                      <p className="mt-2 break-words text-slate-600">
                        {item.description}
                      </p>
                    )}

                    {item.image && (
                      <div className="relative mt-3 aspect-video overflow-hidden rounded-lg bg-slate-50">
                        <Image
                          src={item.image}
                          alt={`${item.categoryName} photograph`}
                          fill
                          sizes="360px"
                          className="object-contain"
                        />
                      </div>
                    )}

                  </div>
                ))}

                {selected.description && (
                  <div className="rounded-xl bg-slate-50 p-3 text-sm">
                    <p className="font-semibold">Customer instructions</p>
                    <p className="mt-2 break-words text-slate-600">
                      {selected.description}
                    </p>
                  </div>
                )}

              </section>

              {(canApprove || canReassign || canReject) && (
                <section className="space-y-4 border-t pt-5">

                  <h4 className="text-sm font-bold">Manage request</h4>

                  {(canApprove || canReassign) && (
                    <>
                      <label htmlFor="active-operator" className="block text-xs font-semibold">
                        {canReassign ? "Replacement operator" : "Assign active operator"}
                      </label>

                      <select
                        id="active-operator"
                        value={operatorId}
                        disabled={busy || operatorsLoading || !!operatorsError}
                        onChange={event => setOperatorId(event.target.value)}
                        className={field}
                      >
                        <option value="">
                          {operatorsLoading ? "Loading operators..." : "Select operator"}
                        </option>

                        {eligibleOperators.map(operator => (
                          <option key={operator._id} value={operator._id}>
                            {operator.name} ({operator.email})
                          </option>
                        ))}
                      </select>

                      {operatorsError && (
                        <p className="text-xs text-red-700">{operatorsError}</p>
                      )}

                      {!operatorsLoading && !operatorsError && eligibleOperators.length === 0 && (
                        <p className="text-xs text-amber-700">
                          No eligible active operators available.
                        </p>
                      )}
                    </>
                  )}

                  {canApprove && (
                    <>
                      <label htmlFor="approval-note" className="block text-xs font-semibold">
                        Approval note (optional)
                      </label>

                      <textarea
                        id="approval-note"
                        value={note}
                        maxLength={500}
                        rows={3}
                        disabled={busy}
                        onChange={event => setNote(event.target.value)}
                        className={field}
                      />

                      <button
                        disabled={busy || !operatorId || operatorsLoading || !!operatorsError}
                        onClick={() => void runAction("approve")}
                        className="w-full rounded-xl bg-[#123b2b] py-3 text-sm font-semibold text-white disabled:opacity-40"
                      >
                        {busy ? "Updating..." : "Approve & Assign"}
                      </button>
                    </>
                  )}

                  {(canReject || canReassign) && (
                    <>
                      <label htmlFor="action-reason" className="block text-xs font-semibold">
                        Action reason
                      </label>

                      <textarea
                        id="action-reason"
                        value={reason}
                        maxLength={500}
                        rows={3}
                        disabled={busy}
                        placeholder="Explain the reason for this action..."
                        onChange={event => setReason(event.target.value)}
                        className={field}
                      />
                    </>
                  )}

                  {canReassign && (
                    <button
                      disabled={busy || !operatorId || reason.trim().length < 5 || operatorsLoading || !!operatorsError}
                      onClick={() => void runAction("reassign")}
                      className="w-full rounded-xl bg-[#123b2b] py-3 text-sm font-semibold text-white disabled:opacity-40"
                    >
                      Reassign Operator
                    </button>
                  )}

                  {canReject && (
                    <button
                      disabled={busy || reason.trim().length < 5}
                      onClick={() => void runAction("reject")}
                      className="w-full rounded-xl border border-red-200 py-3 text-sm font-semibold text-red-700 disabled:opacity-40"
                    >
                      Reject Request
                    </button>
                  )}

                </section>
              )}

              <section className="border-t pt-5">

                <h4 className="mb-4 text-sm font-bold">Activity history</h4>

                <div className="space-y-4 border-l-2 border-green-100 pl-4">
                  {[...selected.history].reverse().map((item, index) => (
                    <div key={`${item.timestamp}-${index}`}>
                      <p className="text-xs font-semibold text-green-900">
                        {item.status.replaceAll("_", " ")}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {new Date(item.timestamp).toLocaleString("en-BD", {
                          timeZone: "Asia/Dhaka"
                        })}
                      </p>

                      {item.note && (
                        <p className="mt-1 break-words text-xs text-slate-600">
                          {item.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

              </section>

            </div>
          )}

        </aside>

      </div>

    </div>
  );
}
