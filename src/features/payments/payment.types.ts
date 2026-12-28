export type PaymentAttemptStatus =
  | "CREATING"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "EXPIRED";

export type PaymentProvider =
  | "STRIPE"
  | "NO_CHARGE";

export interface PaymentRecord {
  _id: string;
  requestId: string;
  requestNumber: string;
  amountMinor: number;
  currency: "bdt";
  provider: PaymentProvider;
  status: PaymentAttemptStatus;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CheckoutResult {
  paymentId: string;
  checkoutUrl: string;
  amountMinor: number;
  currency: "bdt";
}

export interface FreeSettlementResult {
  paymentId: string;
  state: "PAID";
  amountMinor: 0;
  currency: "bdt";
  provider: "NO_CHARGE";
}

export type ReconciliationState =
  | "NO_ACTIVE_PAYMENT"
  | "RECONCILIATION_REQUIRED"
  | "PAID"
  | "CHECKOUT_OPEN"
  | "CHECKOUT_EXPIRED"
  | "PAYMENT_PENDING";

export interface ReconciliationResult {
  state: ReconciliationState;
  canRetry: boolean;
  canResume?: boolean;
}

export interface PaymentQuery {
  page?: number;
  limit?: number;
  status?: PaymentAttemptStatus | "all";
}

export interface PaymentListResponse {
  success: boolean;
  data: PaymentRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function formatPaymentAmount(
  amountMinor: number
): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    currencyDisplay: "code",
    minimumFractionDigits: 2
  }).format(amountMinor / 100);
}

export interface PaymentSummary {
  currency: "bdt";
  totalPaidMinor: number;
  paidRequests: number;
  outstandingMinor: number;
  outstandingRequests: number;
}

export interface PaymentSummaryResponse {
  success: boolean;
  data: PaymentSummary;
}
