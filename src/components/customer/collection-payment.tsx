"use client";

import { useEffect, useRef, useState } from "react";

import {
  Wallet,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Loader2
} from "lucide-react";

import {
  createCheckout,
  reconcilePayment,
  settleFreePayment,
  redirectToCheckout
} from "@/features/payments/payment.api";

import {
  formatPaymentAmount
} from "@/features/payments/payment.types";

import type {
  ReconciliationResult
} from "@/features/payments/payment.types";

import type {
  WasteRequest
} from "@/features/requests/request.types";

export default function CollectionPayment({
  request,
  onRefresh
}: {
  request: WasteRequest;
  onRefresh: () => void;
}) {
  const lock = useRef(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [verification, setVerification] =
    useState<ReconciliationResult | null>(null);

  const paid = request.paymentStatus === "PAID";

  const eligible =
    request.status === "AWAITING_PAYMENT" && !paid;

  const fee = request.finalFee;

  const validFee =
    typeof fee === "number" &&
    Number.isFinite(fee) &&
    fee >= 0;

  const amount = validFee
    ? Math.round(fee * 100)
    : 0;

  const belowMinimum =
    amount > 0 && amount < 7500;

  useEffect(() => {
    if (!eligible) return;

    let active = true;

    reconcilePayment(request._id)
      .then(result => {
        if (!active) return;

        setVerification(result);

        if (result.state === "PAID") {
          onRefresh();
        }
      })
      .catch(err => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to verify payment"
        );
      });

    return () => {
      active = false;
    };
  }, [request._id, eligible, onRefresh]);

  async function verify() {
    if (lock.current) return;

    lock.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    setVerification(null);

    try {
      const result = await reconcilePayment(request._id);

      setVerification(result);

      if (result.state === "PAID") {
        onRefresh();
      } else if (result.state === "CHECKOUT_OPEN") {
        setMessage("Your existing checkout is ready to resume.");
      } else if (result.canRetry) {
        setMessage("You can safely start a payment.");
      } else {
        setMessage("Payment is not yet confirmed. Please check again later.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Payment verification failed"
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function pay() {
    if (
      lock.current ||
      !eligible ||
      !validFee ||
      belowMinimum ||
      !verification ||
      !(verification.canRetry || verification.canResume)
    ) return;

    lock.current = true;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const current = await reconcilePayment(request._id);

      setVerification(current);

      if (current.state === "PAID") {
        onRefresh();
        return;
      }

      if (!(current.canRetry || current.canResume)) {
        setMessage("Payment requires further verification.");
        return;
      }

      if (amount === 0) {
        await settleFreePayment(request._id);
        onRefresh();
        return;
      }

      const checkout = await createCheckout(request._id);

      redirectToCheckout(checkout.checkoutUrl);

    } catch (err) {
      setVerification(null);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to start checkout"
      );

    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  if (!eligible && !paid) return null;

  const canPay =
    eligible &&
    validFee &&
    !belowMinimum &&
    !busy &&
    Boolean(
      verification?.canRetry ||
      verification?.canResume
    );

  return (
    <section className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">

      <div className="flex items-center gap-3 border-b bg-emerald-50/60 p-5">
        <div className="rounded-xl bg-[#123b2b] p-3 text-white">
          <Wallet size={20}/>
        </div>

        <div>
          <h2 className="font-semibold text-[#123b2b]">
            Collection payment
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Secure payment summary
          </p>
        </div>
      </div>

      <div className="space-y-5 p-5">

        <div className="space-y-3">
          {request.items.map(item => (
            <div
              key={item.categoryId}
              className="flex items-start justify-between gap-3 text-sm"
            >
              <div className="min-w-0">
                <p className="font-medium">
                  {item.categoryName}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {item.actualWeight ?? item.estimatedWeight} kg
                </p>
              </div>

              <span className="shrink-0 font-medium">
                {formatPaymentAmount(Math.round(
                  (item.actualWeight ?? item.estimatedWeight)
                  * item.pricePerKg * 100
                ))}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t pt-4">
          <div className="flex justify-between gap-2 text-xs text-slate-500">
            <span>Estimated fee</span>
            <span>
              {formatPaymentAmount(
                Math.round(request.estimatedFee * 100)
              )}
            </span>
          </div>

          <p className="mt-4 text-xs font-medium text-slate-500">
            {paid ? "Settled amount" : "Final payable amount"}
          </p>

          <p className="mt-1 text-2xl font-bold text-[#123b2b]">
            {validFee
              ? formatPaymentAmount(amount)
              : "Unavailable"}
          </p>
        </div>

        {paid ? (
          <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-800">
            <CheckCircle2 size={22}/>
            <div>
              <p className="font-semibold">
                Payment completed
              </p>
              <p className="mt-1 text-xs">
                Verified by EcoLoop
              </p>
            </div>
          </div>
        ) : (
          <>
            {belowMinimum && (
              <p className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                Card checkout currently requires at least
                BDT 75. Please contact support.
              </p>
            )}

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">
                {error}
              </p>
            )}

            {message && (
              <p role="status" className="rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                {message}
              </p>
            )}

            <button
              type="button"
              disabled={!canPay}
              onClick={pay}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123b2b] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#28724d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? (
                <Loader2 size={17} className="animate-spin"/>
              ) : (
                <Wallet size={17}/>
              )}

              {busy
                ? "Please wait..."
                : amount === 0
                  ? "Confirm free collection"
                  : verification?.canResume
                    ? "Resume checkout"
                    : `Pay ${formatPaymentAmount(amount)}`}

              {!busy && <ArrowRight size={16}/>}
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={verify}
              className="flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold text-[#28724d] hover:bg-emerald-50 disabled:opacity-50"
            >
              <RefreshCw size={15}/>
              Check payment status
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck size={16} className="text-[#28724d]"/>
              Secure Stripe Checkout
            </div>

            <p className="text-center text-[11px] text-slate-400">
              Sandbox mode. No real money charged.
            </p>
          </>
        )}

      </div>
    </section>
  );
}
