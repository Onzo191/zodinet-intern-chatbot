import { SOCKET_EVENTS } from "@/constants/socket-events";
import { useSocketContext } from "@/contexts/socket-context";
import { socketManager } from "@/lib/socket-manager";
import { showNotificationWithSound } from "@/lib/utils/notification";
import { useNotificationStore } from "@/store/notification.store";
import { NotificationEventData } from "@/types";
import { INotification, IUser } from "@/types/entities";
import { NotificationType, UserRole } from "@/types/enums";
import { useList } from "@refinedev/core";
import { message } from "antd";
import { useSession } from "next-auth/react";
import { useParams, usePathname } from "next/navigation";
import { useEffect } from "react";

// Helper function to get notification title
const getNotificationTitle = (notification: INotification): string => {
  switch (notification.type) {
    case NotificationType.CONVERSATION:
      // Check if it's an assignment notification based on content
      if (notification.content.includes("has been assigned")) {
        return "Conversation assigned";
      }
      return "Conversation needs assignment";
    case NotificationType.MESSAGE:
      return "New message received";
    case NotificationType.DOCUMENT:
      return "Document update";
    case NotificationType.KNOWLEDGE_BASE:
      return "Knowledge base update";
    case NotificationType.SYSTEM:
      return "System notification";
    default:
      return "Notification";
  }
};

export const useNotificationSocket = () => {
  const { addNotification, setNotifications, setConnectionStatus } =
    useNotificationStore();
  const { data: session } = useSession();
  const { isConnected } = useSocketContext();
  const pathname = usePathname();
  const params = useParams();

  const isViewingConversation = (conversationId: string): boolean => {
    const paramConversationId = params?.conversationId as string;
    const isViewingByParams = paramConversationId === conversationId;

    const currentPath =
      typeof window !== "undefined" ? window.location.pathname : pathname;
    const exactMatch = currentPath === `/conversations/${conversationId}`;
    const includesId = currentPath.includes(`/conversations/${conversationId}`);
    const isViewingByPath = exactMatch || includesId;

    const isViewing = isViewingByParams || isViewingByPath;
    return isViewing;
  };

  // Fetch initial notifications from database
  const { data: notificationsData, refetch: refetchNotifications } =
    useList<INotification>({
      resource: `notifications/user/${session?.user?.id}`,
      sorters: [{ field: "createdAt", order: "desc" }],
      pagination: { pageSize: 100 },
      queryOptions: {
        enabled: !!session?.user?.id,
      },
    });

  useEffect(() => {
    if (notificationsData?.data) {
      setNotifications(notificationsData.data);
    }
  }, [notificationsData?.data, setNotifications]);

  useEffect(() => {
    setConnectionStatus(isConnected);
  }, [isConnected, setConnectionStatus]);

  // Join notification room khi connect
  useEffect(() => {
    if (!isConnected) return;
    if (
      !session?.user?.organizationId ||
      !session?.user?.role ||
      !session?.user?.id
    )
      return;

    const userRole = session.user.role;
    if (userRole !== UserRole.AGENT && userRole !== UserRole.ADMIN) {
      console.log(`🚫 User role ${userRole} is not eligible for notifications`);
      return;
    }

    const userId = session.user.id;
    const orgId = session.user.organizationId;

    socketManager.emit(SOCKET_EVENTS.NOTIFICATION.JOIN, orgId);

    console.log(
      `🔔 Joined notification room for org ${orgId}, user ${userId} as ${userRole}`
    );
  }, [
    isConnected,
    session?.user?.organizationId,
    session?.user?.role,
    session?.user?.id,
  ]);

  // Listen new notifications
  // useEffect(() => {
  //   if (!isConnected) {
  //     return;
  //   }

  //   const unsubscribeNotification = socketManager.on(
  //     SOCKET_EVENTS.NOTIFICATION.NEW,
  //     (data: NotificationEventData) => {
  //       if (data.type === SOCKET_EVENTS.CONVERSATION.UNASSIGNED) {
  //         const notification: INotification = {
  //           id: `notif-${Date.now()}`,
  //           type: NotificationType.CONVERSATION,
  //           content: `${
  //             data.visitorName ? `${data.visitorName} from ` : "Customer from "
  //           }${data.siteName} needs assistance${
  //             data.message ? `: ${data.message}` : ""
  //           }`,
  //           isRead: false,
  //           recipientId: session?.user?.id || "",
  //           recipient: {} as IUser,
  //           createdAt: new Date(data.timestamp),
  //           updatedAt: new Date(data.timestamp),
  //           conversationId: data.conversationId,
  //           site: { name: data.siteName } as any,
  //         };

  //         addNotification(notification);

  //         try {
  //           await refetchNotifications();
  //         } catch (err) {
  //           console.error("Failed to sync notifications:", err);
  //         }

  //         message.success({
  //           content: `${getNotificationTitle(notification)}: ${
  //             notification.content
  //           }`,
  //           duration: 5,
  //         });

  //         // Play sound for unassigned conversation
  //         showNotificationWithSound({
  //           title: "Conversation Needs Assignment",
  //           body: notification.content,
  //           onClick: () => {
  //             console.log(
  //               "Clicked on unassigned conversation notification for conversation:",
  //               data.conversationId
  //             );
  //           },
  //         });

  //         return;
  //       }

  //       if (data.type === SOCKET_EVENTS.CONVERSATION.ASSIGNED) {
  //         const isCurrentUserAssigned =
  //           data.assignedAgentId === session?.user?.id;

  //         if (isCurrentUserAssigned) {
  //           message.success({
  //             content: `You have been assigned to conversation from ${data.siteName}`,
  //             duration: 5,
  //           });

  //           // Play sound for assignment notification
  //           showNotificationWithSound({
  //             title: "Conversation Assigned",
  //             body: `You have been assigned to conversation from ${data.siteName}`,
  //             onClick: () => {
  //               console.log(
  //                 "Clicked on assignment notification for conversation:",
  //                 data.conversationId
  //               );
  //             },
  //           });
  //         } else {
  //           message.info({
  //             content: `Conversation from ${data.siteName} has been assigned to another agent`,
  //             duration: 3,
  //           });

  //           // Play sound for general assignment notification
  //           showNotificationWithSound({
  //             title: "Conversation Assigned",
  //             body: `Conversation from ${data.siteName} has been assigned to another agent`,
  //           });
  //         }
  //         return;
  //       }

  //       if (data.type === SOCKET_EVENTS.MESSAGE.NEW) {
  //         const notification: INotification = {
  //           id: `notif-${Date.now()}`,
  //           type: NotificationType.MESSAGE,
  //           content: `New message from ${data.siteName}: ${
  //             data.messagePreview || "New message"
  //           }`,
  //           isRead: false,
  //           recipientId: session?.user?.id || "",
  //           recipient: {} as IUser,
  //           createdAt: new Date(data.timestamp),
  //           updatedAt: new Date(data.timestamp),
  //           conversationId: data.conversationId,
  //           site: { name: data.siteName } as any,
  //         };

  //         addNotification(notification);

  //         // Show toast notification
  //         message.info({
  //           content: `New message from ${data.siteName}`,
  //           duration: 3,
  //         });

  //         // Show notification with sound
  //         showNotificationWithSound({
  //           title: "New Message",
  //           body: `New message from ${data.siteName}${
  //             data.messagePreview ? `: ${data.messagePreview}` : ""
  //           }`,
  //           onClick: () => {
  //             // Navigate to conversation if needed
  //             console.log(
  //               "Clicked on new message notification for conversation:",
  //               data.conversationId
  //             );
  //           },
  //         });

  //         return;
  //       }

  //       const notification: INotification = {
  //         id: `notif-${Date.now()}`,
  //         type: NotificationType.CONVERSATION,
  //         content: `${
  //           data.visitorName ? `${data.visitorName} from ` : "Customer from "
  //         }${data.siteName} needs assistance${
  //           data.message ? `: ${data.message}` : ""
  //         }`,
  //         isRead: false,
  //         recipientId: session?.user?.id || "",
  //         recipient: {} as IUser,
  //         createdAt: new Date(data.timestamp),
  //         updatedAt: new Date(data.timestamp),
  //         conversationId: data.conversationId,
  //         site: { name: data.siteName } as any,
  //       };

  //       addNotification(notification);

  //       // Show toast notification
  //       message.success({
  //         content: `${getNotificationTitle(notification)}: ${
  //           notification.content
  //         }`,
  //         duration: 5,
  //       });

  //       // Show conversation notification with sound
  //       showNotificationWithSound({
  //         title: "New Conversation",
  //         body: `${
  //           data.visitorName ? `${data.visitorName} from ` : "Customer from "
  //         }${data.siteName} needs assistance${
  //           data.message ? `: ${data.message}` : ""
  //         }`,
  //         onClick: () => {
  //           // Navigate to conversation if needed
  //           console.log(
  //             "Clicked on conversation notification for conversation:",
  //             data.conversationId
  //           );
  //         },
  //       });
  //     }
  //   );
  //   return () => {
  //     unsubscribeNotification();
  //   };
  // }, [isConnected, addNotification, session?.user?.id, session?.user?.role]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeNotification = socketManager.on(
      SOCKET_EVENTS.NOTIFICATION.NEW,
      (data: NotificationEventData) => {
        const handleNotification = async () => {
          const tempNotification: INotification = {
            id: `notif-${Date.now()}`,
            type: NotificationType.CONVERSATION,
            content: `${
              data.visitorName ? `${data.visitorName} from ` : "Customer from "
            }${data.siteName} needs assistance${
              data.message ? `: ${data.message}` : ""
            }`,
            isRead: false,
            recipientId: session?.user?.id || "",
            recipient: {} as IUser,
            createdAt: new Date(data.timestamp),
            updatedAt: new Date(data.timestamp),
            conversationId: data.conversationId,
            site: { name: data.siteName } as any,
          };

          addNotification(tempNotification);

          try {
            await refetchNotifications(); // sync DB -> store
          } catch (err) {
            console.error("Failed to sync notifications:", err);
          }

          message.success({
            content: `${getNotificationTitle(tempNotification)}: ${
              tempNotification.content
            }`,
            duration: 5,
          });

          showNotificationWithSound({
            title: "Conversation Needs Assignment",
            body: tempNotification.content,
          });

          return;
        };

        if (data.type === SOCKET_EVENTS.CONVERSATION.ASSIGNED) {
          const isCurrentUserAssigned =
            data.assignedAgentId === session?.user?.id;

          if (isCurrentUserAssigned) {
            message.success({
              content: `You have been assigned to conversation from ${data.siteName}`,
              duration: 5,
            });

            // Play sound for assignment notification
            showNotificationWithSound({
              title: "Conversation Assigned",
              body: `You have been assigned to conversation from ${data.siteName}`,
              onClick: () => {
                console.log(
                  "Clicked on assignment notification for conversation:",
                  data.conversationId
                );
              },
            });
          } else {
            message.info({
              content: `Conversation from ${data.siteName} has been assigned to another agent`,
              duration: 3,
            });

            // Play sound for general assignment notification
            showNotificationWithSound({
              title: "Conversation Assigned",
              body: `Conversation from ${data.siteName} has been assigned to another agent`,
            });
          }
          return;
        }

        if (data.type === SOCKET_EVENTS.MESSAGE.NEW) {
          // Only add notification and show toast if user is NOT viewing this conversation
          if (!isViewingConversation(data.conversationId)) {
            console.log(
              `📱 Adding notification and showing toast for conversation ${data.conversationId} because user is not viewing it`
            );

            const notification: INotification = {
              id: `notif-${Date.now()}`,
              type: NotificationType.MESSAGE,
              content: `New message from ${data.siteName}: ${
                data.messagePreview || "New message"
              }`,
              isRead: false,
              recipientId: session?.user?.id || "",
              recipient: {} as IUser,
              createdAt: new Date(data.timestamp),
              updatedAt: new Date(data.timestamp),
              conversationId: data.conversationId,
              site: { name: data.siteName } as any,
            };

            addNotification(notification);

            // Show toast notification
            message.info({
              content: `New message from ${data.siteName}`,
              duration: 3,
            });

            // Show notification with sound
            showNotificationWithSound({
              title: "New Message",
              body: `New message from ${data.siteName}${
                data.messagePreview ? `: ${data.messagePreview}` : ""
              }`,
              onClick: () => {
                // Navigate to conversation if needed
                console.log(
                  "Clicked on new message notification for conversation:",
                  data.conversationId
                );
              },
            });
          } else {
            console.log(
              `🔇 NOT adding notification or showing toast for conversation ${data.conversationId} because user is viewing it`
            );
          }

          return;
        }

        const notification: INotification = {
          id: `notif-${Date.now()}`,
          type: NotificationType.CONVERSATION,
          content: `${
            data.visitorName ? `${data.visitorName} from ` : "Customer from "
          }${data.siteName} needs assistance${
            data.message ? `: ${data.message}` : ""
          }`,
          isRead: false,
          recipientId: session?.user?.id || "",
          recipient: {} as IUser,
          createdAt: new Date(data.timestamp),
          updatedAt: new Date(data.timestamp),
          conversationId: data.conversationId,
          site: { name: data.siteName } as any,
        };

        handleNotification(); // gọi async fn
      }
    );

    return () => unsubscribeNotification();
  }, [isConnected, session?.user?.id, addNotification, refetchNotifications]);

  const markNotificationAsRead = (notificationId: string) => {
    try {
      socketManager.emit(SOCKET_EVENTS.NOTIFICATION.MARK_READ, notificationId);
    } catch (error) {
      console.error(error);
    }
  };

  return {
    isConnected,
    refetchNotifications,
    markNotificationAsRead,
  };
};
