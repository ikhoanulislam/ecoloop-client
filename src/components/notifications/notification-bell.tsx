"use client";

import {
  useState,
  useEffect,
  useRef,
  useId,
} from "react";

import Link from "next/link";

import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  CircleCheck,
  ClipboardList,
  CalendarDays,
  Truck,
  Wallet,
  Recycle,
  RefreshCw,
  AlertCircle,
  ArrowRight,
  X,
} from "lucide-react";

import {
  useNotifications,
} from "@/features/notifications/use-notifications";

import type {
  NotificationType,
} from "@/features/notifications/notification.types";

interface NotificationBellProps {

  userId: string;

  role: "customer" | "operator" | "admin";

}

const notificationIcons = {

  REQUEST_CREATED: ClipboardList,

  REQUEST_APPROVED: CircleCheck,

  OPERATOR_ASSIGNED: ClipboardList,

  REQUEST_REJECTED: AlertCircle,

  REQUEST_CANCELLED: X,

  COLLECTION_SCHEDULED: CalendarDays,

  WASTE_COLLECTED: Truck,

  PAYMENT_REQUIRED: Wallet,

  PAYMENT_VERIFIED: CircleCheck,

  RECYCLING_COMPLETED: Recycle,

  SYSTEM: Bell,

} satisfies Record<
  NotificationType,
  typeof Bell
>;

const inboxRoutes = {

  customer: "/dashboard/notifications",

  operator: "/operator/notifications",

  admin: "/admin/notifications",

};

function formatDate(value: string) {

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {

    return "Date unavailable";

  }

  return new Intl.DateTimeFormat(

    "en-BD",

    {

      dateStyle: "medium",

      timeStyle: "short",

      timeZone: "Asia/Dhaka",

    }

  ).format(date);

}

export default function NotificationBell({

  userId,

  role,

}: NotificationBellProps) {

  const [open, setOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);

  const panelId = useId();

  const {

    notifications,

    unreadCount,

    loading,

    error,

    updatedAt,

    mutating,

    mutationError,

    refresh,

    markRead,

    markAllRead,

  } = useNotifications(userId, "all", 1, 5);

  useEffect(() => {

    if (!open) {
      return;
    }

    function handleOutside(event: PointerEvent) {

      if (

        event.target instanceof Node &&

        !rootRef.current?.contains(event.target)

      ) {

        setOpen(false);

      }

    }

    function handleEscape(event: KeyboardEvent) {

      if (event.key === "Escape") {

        setOpen(false);

        triggerRef.current?.focus();

      }

    }

    document.addEventListener(
      "pointerdown",
      handleOutside
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {

      document.removeEventListener(
        "pointerdown",
        handleOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );

    };

  }, [open]);

  useEffect(() => {

    setOpen(false);

  }, [userId, role]);

  if (!userId) {
    return null;
  }

  const hasUnread =
    unreadCount !== null && unreadCount > 0;

  return (

    <div ref={rootRef} className="relative">

      <button

        ref={triggerRef}

        type="button"

        aria-label={
          unreadCount === null

            ? "Notifications, unread count unavailable"

            : `Notifications, ${unreadCount} unread`
        }

        aria-expanded={open}

        aria-controls={open ? panelId : undefined}

        onClick={() => {

          if (!open) {
            refresh();
          }

          setOpen(value => !value);

        }}

        className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"

      >

        <Bell className="h-5 w-5" />

        {hasUnread && (

          <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-rose-600 px-1 text-[10px] font-bold text-white dark:border-slate-900">

            {unreadCount > 99
              ? "99+"
              : unreadCount}

          </span>

        )}

      </button>

      {open && (

        <section

          id={panelId}

          aria-label="Notification inbox"

          className="fixed inset-x-3 top-20 z-50 flex max-h-[calc(100dvh-6rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl motion-safe:animate-[eco-notification-in_160ms_ease-out] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[380px] dark:border-slate-700 dark:bg-slate-900"

        >

          <style>{`
            @keyframes eco-notification-in {
              from {
                opacity: 0;
                transform: translateY(-6px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
          `}</style>

          <header className="flex items-center justify-between gap-3 border-b border-slate-100 p-4 dark:border-slate-800">

            <div className="min-w-0">

              <h2 className="text-base font-bold text-slate-900 dark:text-white">

                Notifications

              </h2>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

                {unreadCount === null

                  ? "Unread count unavailable"

                  : `${unreadCount} unread updates`}

              </p>

            </div>

            <button

              type="button"

              aria-label="Close notifications"

              onClick={() => {

                setOpen(false);

                triggerRef.current?.focus();

              }}

              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"

            >

              <X className="h-4 w-4" />

            </button>

          </header>

          <div className="flex items-center justify-between gap-2 px-4 py-3">

            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">

              Recent updates

            </span>

            <button

              type="button"

              disabled={!hasUnread || mutating || loading}

              onClick={() => void markAllRead()}

              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-40 dark:text-emerald-400 dark:hover:bg-slate-800"

            >

              <CheckCheck className="h-4 w-4" />

              Mark all read

            </button>

          </div>

          {(error || mutationError) && (

            <div

              role="alert"

              className="mx-4 mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200"

            >

              <p className="break-words">

                {mutationError || error}

              </p>

              {error && updatedAt && (

                <p className="mt-1">

                  Showing previously loaded updates.

                </p>

              )}

              <button

                type="button"

                disabled={loading}

                onClick={refresh}

                className="mt-2 inline-flex items-center gap-1 font-semibold disabled:opacity-50"

              >

                <RefreshCw className="h-3 w-3" />

                Refresh

              </button>

            </div>

          )}

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-3">

            {loading && !updatedAt ? (

              <div

                aria-label="Loading notifications"

                className="space-y-3 p-1"

              >

                {[1, 2, 3].map(item => (

                  <div

                    key={item}

                    className="h-20 rounded-xl bg-slate-100 motion-safe:animate-pulse dark:bg-slate-800"

                  />

                ))}

              </div>

            ) : notifications.length === 0 ? (

              <div className="px-5 py-10 text-center">

                <BellOff className="mx-auto mb-3 h-8 w-8 text-slate-400" />

                <p className="text-sm font-semibold text-slate-900 dark:text-white">

                  {error

                    ? "Notifications unavailable"

                    : "You're all caught up"}

                </p>

                <p className="mt-1 text-xs text-slate-500">

                  {error

                    ? "Refresh to try again."

                    : "New updates will appear here."}

                </p>

              </div>

            ) : (

              <div className="space-y-2">

                {notifications.map(notification => {

                  const Icon =

                    notificationIcons[
                      notification.type
                    ] || Bell;

                  const unread =

                    notification.readAt === null;

                  return (

                    <article

                      key={notification._id}

                      className={`flex items-start gap-3 rounded-xl border p-3 transition-colors ${

                        unread

                          ? "border-emerald-100 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/30"

                          : "border-transparent hover:bg-slate-50 dark:hover:bg-slate-800"

                      }`}

                    >

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-[#123B2B] dark:bg-emerald-900 dark:text-emerald-200">

                        <Icon className="h-4 w-4" />

                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="break-words text-sm font-semibold leading-snug text-slate-900 dark:text-white">

                          {notification.title}

                        </p>

                        <p className="mt-1 break-words text-xs leading-relaxed text-slate-600 dark:text-slate-300">

                          {notification.message}

                        </p>

                        <p className="mt-2 text-[11px] text-slate-500">

                          {formatDate(
                            notification.createdAt
                          )}

                        </p>

                        {notification.priority === "high" && unread && (

                          <span className="mt-2 inline-block text-[11px] font-semibold text-amber-700 dark:text-amber-400">

                            Important update

                          </span>

                        )}

                      </div>

                      {unread && (

                        <button

                          type="button"

                          disabled={mutating}

                          aria-label={`Mark ${notification.title} as read`}

                          title="Mark as read"

                          onClick={() =>

                            void markRead(
                              notification._id
                            )

                          }

                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 dark:text-emerald-400 dark:hover:bg-emerald-900"

                        >

                          <Check className="h-4 w-4" />

                        </button>

                      )}

                    </article>

                  );

                })}

              </div>

            )}

          </div>

          <footer className="border-t border-slate-100 p-3 dark:border-slate-800">

            <Link

              href={inboxRoutes[role]}

              onClick={() => setOpen(false)}

              className="flex items-center justify-center gap-2 rounded-xl bg-[#123B2B] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1C503A]"

            >

              View all notifications

              <ArrowRight className="h-4 w-4" />

            </Link>

          </footer>

        </section>

      )}

    </div>

  );

}
