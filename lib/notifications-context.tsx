// lib/notifications-context.tsx
import React, {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from "react";
import { supabase } from "./supabaseClient";

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  created_at: string;
  read: boolean;
};

type NotificationsContextValue = {
  notifications: NotificationItem[];
  unreadCount: number;
  markAllRead: () => void;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(
  null
);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const handleInsert = (payload: any) => {
      const row = payload.new;
      const table = payload.table as string; // memberships / personal_training / group_classes

      let serviceLabel = table;
      if (table === "memberships") serviceLabel = "Membership";
      if (table === "personal_training") serviceLabel = "Personal Training";
      if (table === "group_classes") serviceLabel = "Group Class";

      const price = Number(row.price ?? 0);
      const customer =
        row.fullname || row.member_name || row.user_name || "Customer";

      const title = `New ${serviceLabel} purchase`;
      const message = `${customer} paid ₱${price.toLocaleString("en-PH")} (${
        row.status
      })`;

      const notif: NotificationItem = {
        id:
          row.id?.toString() ??
          row.record_id ??
          `${payload.commit_timestamp}-${Math.random()}`,
        title,
        message,
        created_at: row.created_at ?? payload.commit_timestamp,
        read: false,
      };

      setNotifications((prev) => [notif, ...prev]);
    };

    const channel = supabase
      .channel("owner-notifications")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "memberships" },
        handleInsert
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "personal_training" },
        handleInsert
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "group_classes" },
        handleInsert
      )
      .subscribe((status) => {
        console.log("🔔 Realtime channel status:", status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <NotificationsContext.Provider
      value={{ notifications, unreadCount, markAllRead }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error(
      "useNotifications must be used inside NotificationsProvider"
    );
  }
  return ctx;
}
