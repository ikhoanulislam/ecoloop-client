"use client";

import { useState, useEffect } from "react";

import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CalendarDays,
  ClipboardList,
  Truck,
  Wallet,
  Recycle,
  CircleCheck,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";

import {
  useNotifications,
} from "@/features/notifications/use-notifications";

import type {
  NotificationFilter,
  NotificationType,
} from "@/features/notifications/notification.types";

const icons = {

  REQUEST_CREATED: ClipboardList,
  REQUEST_APPROVED: CircleCheck,
  OPERATOR_ASSIGNED: ClipboardList,
  REQUEST_REJECTED: AlertCircle,
  REQUEST_CANCELLED: AlertCircle,
  COLLECTION_SCHEDULED: CalendarDays,
  WASTE_COLLECTED: Truck,
  PAYMENT_REQUIRED: Wallet,
  PAYMENT_VERIFIED: CircleCheck,
  RECYCLING_COMPLETED: Recycle,
  SYSTEM: Bell,

} satisfies Record<NotificationType, typeof Bell>;

const filters: {
  value: NotificationFilter;
  label: string;
}[] = [

  { value: "all", label: "All notifications" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },

];

function formatDate(value: string) {

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-BD", {

    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",

  }).format(date);

}

function NotificationInbox({

  userId,

}: {

  userId: string;

}) {

  const [filter, setFilter] =
    useState<NotificationFilter>("all");

  const [page, setPage] = useState(1);

  const {

    notifications,
    unreadCount,
    pagination,
    loading,
    error,
    updatedAt,
    mutating,
    mutationError,
    refresh,
    markRead,
    markAllRead,

  } = useNotifications(
    userId,
    filter,
    page,
    10
  );

  useEffect(() => {

    if (!pagination || loading || error) {
      return;
    }

    const lastPage = Math.max(
      1,
      pagination.totalPages
    );

    if (page > lastPage) {
      setPage(lastPage);
    }

  }, [pagination, loading, error, page]);

  const total = pagination?.total ?? null;

  return (

    <main className="mx-auto w-full max-w-6xl space-y-6 pb-8">

      <section className="relative overflow-hidden rounded-3xl bg-[#123B2B] p-6 text-white sm:p-8">

        <Bell className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rotate-12 text-white/5" />

        <div className="relative">

          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C4EE91] text-[#123B2B]">

            <Bell className="h-6 w-6" />

          </div>

          <p className="text-xs font-semibold uppercase tracking-widest text-[#C4EE91]">

            EcoLoop workspace

          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">

            Notification Center

          </h1>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-emerald-100">

            Stay informed about pickup requests,
            collection schedules, payments and
            recycling updates.

          </p>

        </div>

      </section>

      <section className="grid grid-cols-2 gap-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">

          <p className="text-sm text-slate-500">

            Unread updates

          </p>

          <p className="mt-2 text-3xl font-bold text-emerald-700 dark:text-emerald-400">

            {unreadCount ?? "--"}

          </p>

        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">

          <p className="text-sm text-slate-500">

            {filter === "all"
              ? "Total notifications"
              : "Matching notifications"}

          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">

            {total ?? "--"}

          </p>

        </div>

      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">

        <header className="space-y-4 border-b border-slate-100 p-4 sm:p-5 dark:border-slate-800">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>

              <h2 className="font-bold text-slate-900 dark:text-white">

                Notification history

              </h2>

              <p className="mt-1 text-xs text-slate-500">

                Manage your account updates

              </p>

            </div>

            <div className="flex flex-wrap items-center gap-2">

              <button

                type="button"

                disabled={loading || mutating}

                onClick={refresh}

                aria-label="Refresh notifications"

                className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"

              >

                <RefreshCw className={`h-4 w-4 ${loading ? "motion-safe:animate-spin" : ""}`} />

              </button>

              <button

                type="button"

                disabled={
                  !unreadCount ||
                  mutating ||
                  loading
                }

                onClick={() => void markAllRead()}

                className="inline-flex items-center gap-2 rounded-xl bg-[#123B2B] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#1C503A] disabled:opacity-40"

              >

                <CheckCheck className="h-4 w-4" />

                Mark all read

              </button>

            </div>

          </div>

          <div

            aria-label="Notification filters"

            className="flex flex-wrap gap-2"

          >

            {filters.map(item => (

              <button

                key={item.value}

                type="button"

                aria-pressed={filter === item.value}

                onClick={() => {

                  setFilter(item.value);
                  setPage(1);

                }}

                className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${

                  filter === item.value

                    ? "bg-[#123B2B] text-white"

                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"

                }`}

              >

                {item.label}

              </button>

            ))}

          </div>

        </header>

        {(error || mutationError) && (

          <div

            role="alert"

            className="m-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200"

          >

            <p>{mutationError || error}</p>

            {error && updatedAt && (

              <p className="mt-1 text-xs">

                Showing previously loaded data.

              </p>

            )}

            <button

              type="button"

              disabled={loading}

              onClick={refresh}

              className="mt-2 font-semibold underline"

            >

              Try again

            </button>

          </div>

        )}

        <div className="space-y-3 p-4 sm:p-5">

          {loading && !updatedAt ? (

            <div aria-label="Loading notifications">

              {[1, 2, 3, 4].map(item => (

                <div

                  key={item}

                  className="mb-3 h-24 rounded-xl bg-slate-100 motion-safe:animate-pulse dark:bg-slate-800"

                />

              ))}

            </div>

          ) : notifications.length === 0 ? (

            <div className="px-4 py-14 text-center">

              <BellOff className="mx-auto mb-4 h-10 w-10 text-slate-400" />

              <h3 className="font-semibold text-slate-900 dark:text-white">

                {error

                  ? "Notifications unavailable"

                  : filter === "unread"

                    ? "You're all caught up"

                    : "No notifications found"}

              </h3>

              <p className="mt-2 text-sm text-slate-500">

                {error

                  ? "Please refresh to try again."

                  : "New account updates will appear here."}

              </p>

            </div>

          ) : notifications.map(notification => {

            const Icon =
              icons[notification.type] || Bell;

            const unread =
              notification.readAt === null;

            return (

              <article

                key={notification._id}

                className={`flex items-start gap-3 rounded-2xl border p-3 sm:gap-4 sm:p-4 ${

                  unread

                    ? "border-emerald-100 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/30"

                    : "border-slate-100 dark:border-slate-800"

                }`}

              >

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-[#123B2B] dark:bg-emerald-900 dark:text-emerald-200">

                  <Icon className="h-5 w-5" />

                </div>

                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-2">

                    <h3 className="break-words text-sm font-semibold text-slate-900 dark:text-white">

                      {notification.title}

                    </h3>

                    {unread && (

                      <span className="h-2 w-2 rounded-full bg-emerald-600">

                        <span className="sr-only">

                          Unread

                        </span>

                      </span>

                    )}

                  </div>

                  <p className="mt-1 break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">

                    {notification.message}

                  </p>

                  <p className="mt-3 text-xs text-slate-500">

                    {formatDate(notification.createdAt)}

                  </p>

                  {notification.priority === "high" && unread && (

                    <p className="mt-2 text-xs font-semibold text-amber-700 dark:text-amber-400">

                      Important update

                    </p>

                  )}

                  {unread && (

                    <button

                      type="button"

                      disabled={mutating}

                      onClick={() => void markRead(notification._id)}

                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 disabled:opacity-40 dark:text-emerald-400"

                    >

                      <Check className="h-4 w-4" />

                      Mark as read

                    </button>

                  )}

                </div>

              </article>

            );

          })}

        </div>

        {pagination && (

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4 dark:border-slate-800">

            <p className="text-xs text-slate-500">

              Page {page} of {Math.max(1, pagination.totalPages)}

            </p>

            <div className="flex items-center gap-2">

              <button

                type="button"

                disabled={page <= 1 || loading || mutating}

                onClick={() => setPage(value => Math.max(1, value - 1))}

                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold disabled:opacity-40 dark:border-slate-700"

              >

                <ChevronLeft className="h-4 w-4" />

                Previous

              </button>

              <button

                type="button"

                disabled={!pagination.hasNextPage || loading || mutating}

                onClick={() => setPage(value => value + 1)}

                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold disabled:opacity-40 dark:border-slate-700"

              >

                Next

                <ChevronRight className="h-4 w-4" />

              </button>

            </div>

          </footer>

        )}

      </section>

      {updatedAt && (

        <p className="text-center text-xs text-slate-500">

          Last refreshed: {formatDate(updatedAt)} (Dhaka time)

        </p>

      )}

    </main>

  );

}

export default function NotificationCenter() {

  const { data: session, isPending } =
    useSession();

  if (isPending) {

    return (

      <div

        role="status"

        className="rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-slate-800"

      >

        Loading your account...

      </div>

    );

  }

  if (!session?.user?.id) {

    return (

      <div className="rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-slate-800">

        Sign in to view your notifications.

      </div>

    );

  }

  return (

    <NotificationInbox

      key={session.user.id}

      userId={session.user.id}

    />

  );

}
