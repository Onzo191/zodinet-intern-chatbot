import { create } from "zustand";
import { persist, subscribeWithSelector } from "zustand/middleware";
import { INotification } from "../types";

interface NotificationStore {
  notifications: INotification[];
  unreadCount: number;
  isConnected: boolean;

  addNotification: (notification: INotification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  removeNotificationsByConversationId: (conversationId: string) => void;
  setNotifications: (notifications: INotification[]) => void;
  updateUnreadCount: (count: number) => void;
  clearAll: () => void;
  setConnectionStatus: (connected: boolean) => void;
  findNotificationId: (id: string) => string | undefined;
}

const clientStorage =
  typeof window !== "undefined"
    ? {
        getItem: (name: string) => {
          try {
            const str = localStorage.getItem(name);
            if (!str) return null;

            const data = JSON.parse(str);

            if (!data.state || !Array.isArray(data.state.notifications)) {
              localStorage.removeItem(name);
              return null;
            }

            data.state.notifications = data.state.notifications
              .map((n: any) => {
                if (!n || typeof n !== "object") return null;
                return {
                  ...n,
                  createdAt: (() => {
                    try {
                      const date = new Date(n.createdAt || new Date());
                      return isNaN(date.getTime()) ? new Date() : date;
                    } catch {
                      return new Date();
                    }
                  })(),
                  updatedAt: (() => {
                    try {
                      const date = new Date(n.updatedAt || new Date());
                      return isNaN(date.getTime()) ? new Date() : date;
                    } catch {
                      return new Date();
                    }
                  })(),
                };
              })
              .filter(Boolean);

            return data;
          } catch (e) {
            console.error("Error parsing notification storage, clearing:", e);
            localStorage.removeItem(name);
            return null;
          }
        },
        setItem: (name: string, value: any) => {
          try {
            const dataToStore = {
              ...value,
              state: {
                ...value.state,
                notifications:
                  value.state.notifications?.map((n: any) => ({
                    ...n,
                    createdAt: (() => {
                      try {
                        if (n.createdAt instanceof Date) {
                          return isNaN(n.createdAt.getTime())
                            ? new Date().toISOString()
                            : n.createdAt.toISOString();
                        }
                        if (typeof n.createdAt === "string") {
                          const date = new Date(n.createdAt);
                          return isNaN(date.getTime())
                            ? new Date().toISOString()
                            : date.toISOString();
                        }
                        return new Date().toISOString();
                      } catch {
                        return new Date().toISOString();
                      }
                    })(),
                    updatedAt: (() => {
                      try {
                        if (n.updatedAt instanceof Date) {
                          return isNaN(n.updatedAt.getTime())
                            ? new Date().toISOString()
                            : n.updatedAt.toISOString();
                        }
                        if (typeof n.updatedAt === "string") {
                          const date = new Date(n.updatedAt);
                          return isNaN(date.getTime())
                            ? new Date().toISOString()
                            : date.toISOString();
                        }
                        return new Date().toISOString();
                      } catch {
                        return new Date().toISOString();
                      }
                    })(),
                  })) || [],
              },
            };
            localStorage.setItem(name, JSON.stringify(dataToStore));
          } catch (e) {
            console.error("Error storing notification data:", e);
          }
        },
        removeItem: (name: string) => {
          localStorage.removeItem(name);
        },
      }
    : undefined;

export const useNotificationStore = create<NotificationStore>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        notifications: [],
        unreadCount: 0,
        isConnected: false,

        addNotification: notification => {
          set(state => {
            const notifWithTemp = {
              ...notification,
              tempId: notification.id.startsWith("notif-")
                ? notification.id
                : undefined,
            };
            return {
              notifications: [notifWithTemp, ...state.notifications],
              unreadCount: notification.isRead
                ? state.unreadCount
                : state.unreadCount + 1,
            };
          });
        },

        findNotificationId: (id: string) => {
          const { notifications } = get();
          const notif = notifications.find(
            n => n.id === id || (n as any).tempId === id
          );
          return notif?.id;
        },

        markAsRead: id =>
          set(state => ({
            notifications: state.notifications.map(n =>
              n.id === id ? { ...n, isRead: true } : n
            ),
            unreadCount: Math.max(0, state.unreadCount - 1),
          })),

        markAllAsRead: () =>
          set(state => ({
            notifications: state.notifications.map(n => ({
              ...n,
              isRead: true,
            })),
            unreadCount: 0,
          })),

        removeNotification: id =>
          set(state => {
            const notification = state.notifications.find(n => n.id === id);
            return {
              notifications: state.notifications.filter(n => n.id !== id),
              unreadCount:
                notification && !notification.isRead
                  ? Math.max(0, state.unreadCount - 1)
                  : state.unreadCount,
            };
          }),

        removeNotificationsByConversationId: conversationId =>
          set(state => {
            const removedNotifications = state.notifications.filter(
              n => n.conversationId === conversationId
            );
            const unreadRemovedCount = removedNotifications.filter(
              n => !n.isRead
            ).length;

            return {
              notifications: state.notifications.filter(
                n => n.conversationId !== conversationId
              ),
              unreadCount: Math.max(0, state.unreadCount - unreadRemovedCount),
            };
          }),

        setNotifications: notifications =>
          set({
            notifications,
            unreadCount: notifications.filter(n => !n.isRead).length,
          }),

        updateUnreadCount: count => set({ unreadCount: count }),

        clearAll: () =>
          set({
            notifications: [],
            unreadCount: 0,
          }),

        setConnectionStatus: connected =>
          set({
            isConnected: connected,
          }),
      }),
      {
        name: "notification-storage",
        partialize: state => ({
          notifications: state.notifications,
          unreadCount: state.unreadCount,
        }),
        storage: clientStorage,
      }
    )
  )
);
