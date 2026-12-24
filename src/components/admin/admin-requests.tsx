"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Search, ClipboardCheck } from "lucide-react";

import { demoRequests } from "@/data/demo-requests";
import { operatorRequests } from "@/data/operator-requests";
import { operators, serviceAreas } from "@/data/admin-preview";

import type { WasteRequest } from "@/types/request";
import StatusBadge from "@/components/dashboard/status-badge";

const initialRequests = Array.from(
  new Map(
    [...demoRequests, ...operatorRequests]
      .map(request => [request.id, request])
  ).values()
);

export default function AdminRequests() {
  const [requests, setRequests] =
    useState<WasteRequest[]>(initialRequests);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState("");
  const [operatorId, setOperatorId] = useState("");
  const [reason, setReason] = useState("");

  const selected = requests.find(r => r.id === selectedId);

  const filtered = requests.filter(request =>
    `${request.id} ${request.customerName} ${request.areaName}`
      .toLowerCase().includes(search.toLowerCase()) &&
    (filter === "ALL" || request.status === filter)
  );

  const eligibleOperators = operators.filter(operator =>
    operator.active &&
    serviceAreas.some(area =>
      area.active &&
      area.id === operator.areaId &&
      area.name === selected?.areaName
    )
  );

  function approve() {
    if (!selected || selected.status !== "REQUESTED") return;

    const operator = eligibleOperators.find(
      item => item.id === operatorId
    );

    if (!operator) {
      toast.error("Select an eligible active operator.");
      return;
    }

    const timestamp = new Date().toISOString();

    setRequests(previous => previous.map(request =>
      request.id === selected.id
        ? {
            ...request,
            status: "APPROVED",
            operatorName: operator.name,
            updatedAt: timestamp,
            history: [
              ...request.history,
              {
                status: "APPROVED",
                timestamp,
                note: "Preview approval and assignment",
              },
            ],
          }
        : request
    ));

    toast.success("Preview request approved and assigned.");
  }

  function reject() {
    if (!selected || selected.status !== "REQUESTED") return;

    if (reason.trim().length < 5) {
      toast.error("Provide a valid rejection reason.");
      return;
    }

    const timestamp = new Date().toISOString();

    setRequests(previous => previous.map(request =>
      request.id === selected.id
        ? {
            ...request,
            status: "REJECTED",
            updatedAt: timestamp,
            history: [
              ...request.history,
              {
                status: "REJECTED",
                timestamp,
                note: reason.trim(),
              },
            ],
          }
        : request
    ));

    toast.success("Preview request rejected.");
  }

  return (
    <div className="space-y-6">

      <div>
        <h2 className="text-3xl font-bold">Request Management</h2>
        <p className="mt-2 text-slate-500">
          Review collection requests and assign operators.
        </p>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_360px]">

        <section className="min-w-0 rounded-2xl border bg-white p-5">

          <div className="mb-5 flex flex-wrap gap-3">
            <div className="relative min-w-[180px] flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                aria-label="Search requests"
                placeholder="Search requests..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full rounded-xl border py-3 pl-11 pr-4 text-sm"
              />
            </div>

            <select
              aria-label="Filter request status"
              value={filter}
              onChange={e => setFilter(e.target.value)}
              className="rounded-xl border px-4 py-3 text-sm"
            >
              {[
                "ALL", "REQUESTED", "APPROVED",
                "SCHEDULED", "COLLECTED",
                "AWAITING_PAYMENT", "PAID",
                "COMPLETED", "REJECTED", "CANCELLED"
              ].map(status => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  {["Request", "Customer", "Fee", "Status", "Action"]
                    .map(label => (
                      <th key={label} className="p-4">{label}</th>
                    ))}
                </tr>
              </thead>

              <tbody className="divide-y">
                {filtered.map(request => (
                  <tr key={request.id}>
                    <td className="p-4 font-bold text-green-900">
                      {request.id}
                    </td>

                    <td className="p-4">{request.customerName}</td>

                    <td className="p-4">
                      BDT {request.finalFee ?? request.estimatedFee}
                    </td>

                    <td className="p-4">
                      <StatusBadge status={request.status} />
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => {
                          setSelectedId(request.id);
                          setOperatorId("");
                          setReason("");
                        }}
                        className="font-semibold text-green-800"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!filtered.length && (
            <p className="py-12 text-center text-sm text-slate-500">
              No matching requests available.
            </p>
          )}
        </section>

        <aside className="rounded-2xl border bg-white p-6">
          <ClipboardCheck size={30} className="text-green-800" />

          <h3 className="mt-4 text-xl font-bold">Request review</h3>

          {!selected ? (
            <p className="mt-4 text-sm text-slate-500">
              Select a request to review its information.
            </p>
          ) : (
            <div className="mt-6 space-y-5">

              <div className="flex flex-wrap justify-between gap-2">
                <strong>{selected.id}</strong>
                <StatusBadge status={selected.status} />
              </div>

              <div className="space-y-3 text-sm">
                <p>Customer: {selected.customerName}</p>
                <p>Area: {selected.areaName}</p>
                <p>Address: {selected.address}</p>
                <p>Date: {selected.preferredDate}</p>
                <p>Operator: {selected.operatorName || "Unassigned"}</p>
              </div>

              {selected.items.map(item => (
                <div
                  key={item.categoryId}
                  className="flex justify-between rounded-xl bg-slate-50 p-3 text-sm"
                >
                  <span>{item.categoryName}</span>
                  <strong>{item.estimatedWeight} kg</strong>
                </div>
              ))}

              {selected.status === "REQUESTED" && (
                <>
                  <div>
                    <label htmlFor="assign-operator" className="mb-2 block text-sm font-semibold">
                      Assign operator
                    </label>

                    <select
                      id="assign-operator"
                      value={operatorId}
                      onChange={e => setOperatorId(e.target.value)}
                      className="w-full rounded-xl border p-3 text-sm"
                    >
                      <option value="">Select operator</option>

                      {eligibleOperators.map(operator => (
                        <option key={operator.id} value={operator.id}>
                          {operator.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    disabled={!operatorId}
                    onClick={approve}
                    className="w-full rounded-xl bg-[#14532d] py-3 font-semibold text-white disabled:opacity-40"
                  >
                    Approve & Assign
                  </button>

                  <div className="border-t pt-5">
                    <label htmlFor="rejection-reason" className="mb-2 block text-sm font-semibold">
                      Rejection reason
                    </label>

                    <textarea
                      id="rejection-reason"
                      value={reason}
                      onChange={e => setReason(e.target.value)}
                      maxLength={500}
                      rows={3}
                      className="w-full rounded-xl border p-3 text-sm"
                    />

                    <button
                      disabled={reason.trim().length < 5}
                      onClick={reject}
                      className="mt-3 w-full rounded-xl border border-red-200 py-3 font-semibold text-red-700 disabled:opacity-40"
                    >
                      Reject Request
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </aside>
      </div>

      <p className="text-xs text-slate-500">
        Development preview. Approval and assignment are not persisted.
      </p>
    </div>
  );
}
