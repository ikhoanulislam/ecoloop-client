import { apiRequest } from "@/lib/api-client";

import type {
  CheckoutResult,
  FreeSettlementResult,
  ReconciliationResult,
  PaymentQuery,
  PaymentListResponse
} from "./payment.types";

const BASE = "/api/payments";

interface PaymentResponse<T> {
  success: boolean;
  data: T;
}

export async function createCheckout(
  requestId: string
): Promise<CheckoutResult> {

  const result = await apiRequest<
    PaymentResponse<CheckoutResult>
  >(
    `${BASE}/checkout`,
    {
      method: "POST",
      body: JSON.stringify({ requestId })
    },
    true
  );

  return result.data;
}

export async function settleFreePayment(
  requestId: string
): Promise<FreeSettlementResult> {

  const result = await apiRequest<
    PaymentResponse<FreeSettlementResult>
  >(
    `${BASE}/settle-free`,
    {
      method: "POST",
      body: JSON.stringify({ requestId })
    },
    true
  );

  return result.data;
}

export async function reconcilePayment(
  requestId: string
): Promise<ReconciliationResult> {

  const result = await apiRequest<
    PaymentResponse<ReconciliationResult>
  >(
    `${BASE}/reconcile`,
    {
      method: "POST",
      body: JSON.stringify({ requestId })
    },
    true
  );

  return result.data;
}

export async function getMyPayments(
  query: PaymentQuery = {}
): Promise<PaymentListResponse> {

  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  });

  const search = params.toString();

  return apiRequest<PaymentListResponse>(
    `${BASE}${search ? `?${search}` : ""}`,
    { method: "GET" },
    true
  );
}

export function redirectToCheckout(
  checkoutUrl: string
): void {

  const url = new URL(checkoutUrl);

  if (
    url.protocol !== "https:" ||
    url.hostname !== "checkout.stripe.com" ||
    url.username ||
    url.password ||
    url.port
  ) {
    throw new Error("Invalid secure checkout URL");
  }

  window.location.assign(url.href);
}

export async function getPaymentSummary() {
  return apiRequest<
    import("./payment.types").PaymentSummaryResponse
  >(
    "/api/payments/summary",
    { method: "GET" },
    true
  );
}
