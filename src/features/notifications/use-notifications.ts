"use client";

import {

  useState,
  useEffect,
  useCallback,
  useRef,

} from "react";

import { ApiError } from "@/lib/api-client";

import {

  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,

} from "./notification.api";

import type {

  AppNotification,
  NotificationFilter,
  NotificationPagination,

} from "./notification.types";

const POLLING_INTERVAL = 30_000;

interface NotificationState {

  scope: string;

  notifications: AppNotification[];

  unreadCount: number | null;

  pagination: NotificationPagination | null;

  loading: boolean;

  error: string | null;

  updatedAt: string | null;

}

function initialState(
  scope: string,
  loading = true
): NotificationState {

  return {

    scope,

    notifications: [],

    unreadCount: null,

    pagination: null,

    loading,

    error: null,

    updatedAt: null,

  };

}

function errorMessage(error: unknown) {

  return error instanceof Error

    ? error.message

    : "Unable to load notifications";

}

export function useNotifications(

  userId: string,

  status: NotificationFilter = "all",

  page = 1,

  limit = 20

) {

  const scope = JSON.stringify([
    userId, status, page, limit
  ]);

  const [state, setState] = useState(
    () => initialState(scope, Boolean(userId))
  );

  const [revision, setRevision] = useState(0);

  const [mutation, setMutation] = useState<{

    scope: string;

    busy: boolean;

    error: string | null;

  }>({

    scope,

    busy: false,

    error: null,

  });

  const mutationLock = useRef<symbol | null>(null);

  const activeScope = useRef("");

  useEffect(() => {

    activeScope.current = scope;

    mutationLock.current = null;

    return () => {

      activeScope.current = "";

      mutationLock.current = null;

    };

  }, [scope]);

  const refresh = useCallback(() => {

    setRevision(value => value + 1);

  }, []);

  useEffect(() => {

    if (!userId) {

      setState(initialState(scope, false));

      return;

    }

    let active = true;

    let running = false;

    let authBlocked = false;

    const controller = new AbortController();

    async function load() {

      if (!active || running || authBlocked) {
        return;
      }

      running = true;

      setState(previous => ({

        ...(previous.scope === scope

          ? previous

          : initialState(scope)),

        loading: true,

      }));

      try {

        const response = await getNotifications(

          { status, page, limit },

          controller.signal

        );

        if (!active) {
          return;
        }

        if (

          !response.success ||

          !Array.isArray(response.data) ||

          !Number.isSafeInteger(
            response.unreadCount
          ) ||

          response.unreadCount < 0 ||

          !response.pagination

        ) {

          throw new Error(
            "Invalid notification response"
          );

        }

        setState({

          scope,

          notifications: response.data,

          unreadCount: response.unreadCount,

          pagination: response.pagination,

          loading: false,

          error: null,

          updatedAt: new Date().toISOString(),

        });

      } catch (error) {

        if (!active || controller.signal.aborted) {
          return;
        }

        const unauthorized =

          error instanceof ApiError &&

          [401, 403].includes(error.status);

        if (unauthorized) {
          authBlocked = true;
        }

        setState(previous => ({

          ...(unauthorized ||
              previous.scope !== scope

            ? initialState(scope, false)

            : previous),

          loading: false,

          error: errorMessage(error),

        }));

      } finally {

        running = false;

      }

    }

    function refreshWhenVisible() {

      if (document.visibilityState === "visible") {

        void load();

      }

    }

    void load();

    const timer = window.setInterval(

      refreshWhenVisible,

      POLLING_INTERVAL

    );

    document.addEventListener(

      "visibilitychange",

      refreshWhenVisible

    );

    return () => {

      active = false;

      controller.abort();

      window.clearInterval(timer);

      document.removeEventListener(

        "visibilitychange",

        refreshWhenVisible

      );

    };

  }, [

    userId,
    scope,
    status,
    page,
    limit,
    revision,

  ]);

  const runMutation = useCallback(async (

    action: () => Promise<unknown>

  ): Promise<boolean> => {

    if (

      !userId ||

      mutationLock.current ||

      activeScope.current !== scope

    ) {

      return false;

    }

    const operation = Symbol();

    mutationLock.current = operation;

    setMutation({

      scope,

      busy: true,

      error: null,

    });

    try {

      await action();

      if (

        activeScope.current !== scope ||

        mutationLock.current !== operation

      ) {

        return false;

      }

      refresh();

      return true;

    } catch (error) {

      if (

        activeScope.current === scope &&

        mutationLock.current === operation

      ) {

        setMutation({

          scope,

          busy: false,

          error: errorMessage(error),

        });

        refresh();

      }

      return false;

    } finally {

      if (mutationLock.current === operation) {

        mutationLock.current = null;

        setMutation(previous => ({

          ...previous,

          busy: false,

        }));

      }

    }

  }, [userId, scope, refresh]);

  const markRead = useCallback(

    (id: string) => runMutation(

      () => markNotificationAsRead(id)

    ),

    [runMutation]

  );

  const markAllRead = useCallback(

    () => runMutation(

      () => markAllNotificationsAsRead()

    ),

    [runMutation]

  );

  const visibleState = state.scope === scope

    ? state

    : initialState(scope, Boolean(userId));

  return {

    ...visibleState,

    mutating:

      mutation.scope === scope &&
      mutation.busy,

    mutationError:

      mutation.scope === scope

        ? mutation.error

        : null,

    refresh,

    markRead,

    markAllRead,

  };

}
