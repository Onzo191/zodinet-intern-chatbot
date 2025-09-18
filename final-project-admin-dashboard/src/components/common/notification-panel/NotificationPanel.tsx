"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import { useNotificationSocket } from "@/hooks/socket/use-notification-socket";
import { formatDateLocal } from "@/lib/formatDate";
import { useNotificationStore } from "@/store/notification.store";
import { INotification, NotificationType, UserRole } from "@/types";
import {
  BellOutlined,
  CheckOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  InfoCircleOutlined,
  MessageOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { useCustomMutation } from "@refinedev/core";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Dropdown,
  Empty,
  List,
  Modal,
  Space,
  Tabs,
  Typography,
  message,
} from "antd";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCallback, useContext, useEffect, useState } from "react";
const { Text, Title } = Typography;

function getNotificationIcon(type: NotificationType) {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";
  switch (type) {
    case NotificationType.CONVERSATION:
      return (
        <ExclamationCircleOutlined
          style={{ color: isDark ? "#faad14" : "#fa8c16" }}
        />
      );
    case NotificationType.MESSAGE:
      return (
        <MessageOutlined style={{ color: isDark ? "#40a9ff" : "#1890ff" }} />
      );
    case NotificationType.SYSTEM:
      return (
        <SettingOutlined style={{ color: isDark ? "#f759ab" : "#eb2f96" }} />
      );
    default:
      return (
        <InfoCircleOutlined style={{ color: isDark ? "#40a9ff" : "#1890ff" }} />
      );
  }
}

function getNotificationTitle(notification: INotification): string {
  switch (notification.type) {
    case NotificationType.CONVERSATION:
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
}

function formatTimeAgo(date: Date | string | any) {
  try {
    if (!date) return "Unknown";
    const localDateStr = formatDateLocal(date, "YYYY-MM-DD HH:mm:ss");
    const localDate = new Date(localDateStr.replace(/-/g, "/"));
    const now = new Date();
    const diffMs = now.getTime() - localDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return formatDateLocal(date, "DD-MM HH:mm");
  } catch (error) {
    console.error("Error formatting time ago:", error);
    return "Unknown";
  }
}

import type { DropdownProps } from "antd";

export function NotificationPanel({
  placement = "bottomRight",
  maxWidth = 450,
}: {
  placement?: DropdownProps["placement"];
  maxWidth?: number;
}) {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("assign");
  const [visibleAssignCount, setVisibleAssignCount] = useState(10);
  const [visibleSystemCount, setVisibleSystemCount] = useState(10);
  const [visibleMessageCount, setVisibleMessageCount] = useState(10);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
  } = useNotificationStore();

  // API mutations for notification operations
  const { mutate: markAsReadMutation, isLoading: isMarkingAsRead } =
    useCustomMutation();

  const { mutate: markAllAsReadMutation, isLoading: isMarkingAllAsRead } =
    useCustomMutation();

  const {
    mutate: deleteNotificationMutation,
    isLoading: isDeletingNotification,
  } = useCustomMutation();

  const {
    mutate: deleteAllNotificationsMutation,
    isLoading: isDeletingAllNotifications,
  } = useCustomMutation();

  useEffect(() => {
    if (open) {
      setVisibleAssignCount(10);
      setVisibleMessageCount(10);
      setVisibleSystemCount(10);
    }
  }, [open]);

  const { isConnected, markNotificationAsRead, refetchNotifications } =
    useNotificationSocket();

  const assignNotifications = notifications
    .filter(n => n && n.type === NotificationType.CONVERSATION)
    .map(n => ({ ...n }));

  // Group message notifications by conversationId
  const groupedMessageNotifications = notifications
    .filter(n => n && n.type === NotificationType.MESSAGE)
    .reduce((groups: { [key: string]: INotification[] }, notification) => {
      const key = notification.conversationId || "no-conversation";
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(notification);
      return groups;
    }, {});

  // Convert grouped messages to display format
  const messageNotifications = Object.entries(groupedMessageNotifications)
    .map(([conversationId, notifications]) => {
      const sortedNotifications = notifications.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      const latestNotification = sortedNotifications[0];
      const unreadCount = notifications.filter(n => !n.isRead).length;
      const totalCount = notifications.length;

      return {
        ...latestNotification,
        id: `group-${conversationId}`,
        originalIds: notifications.map(n => n.id),
        content:
          totalCount > 1
            ? `${totalCount} new messages in this conversation`
            : latestNotification.content,
        groupedNotifications: sortedNotifications,
        unreadCount,
        totalCount,
        isGrouped: totalCount > 1,
      };
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  const systemNotifications = notifications
    .filter(n => n && n.type === NotificationType.SYSTEM)
    .map(n => ({ ...n }));

  const assignUnreadCount = assignNotifications.filter(n => !n.isRead).length;
  const messageUnreadCount = Object.values(groupedMessageNotifications)
    .flat()
    .filter(n => !n.isRead).length;
  const systemUnreadCount = systemNotifications.filter(n => !n.isRead).length;

  // Check user roles
  const isAgent = session?.user?.role === UserRole.AGENT;
  const isAdmin = session?.user?.role === UserRole.ADMIN;
  const isSuperAdmin = session?.user?.role === UserRole.SUPER_ADMIN;

  let totalUnreadCount = 0;
  if (isSuperAdmin) {
    totalUnreadCount = systemUnreadCount;
  } else if (isAgent) {
    totalUnreadCount =
      assignUnreadCount + messageUnreadCount + systemUnreadCount;
  } else if (isAdmin) {
    totalUnreadCount = assignUnreadCount + systemUnreadCount;
  }

  // Reset active tab based on role
  useEffect(() => {
    if (isSuperAdmin && activeTab !== "system") {
      setActiveTab("system");
    } else if (isAdmin && activeTab === "message") {
      setActiveTab("assign");
    }
  }, [isSuperAdmin, isAdmin, activeTab]);

  const handleMarkAsRead = (id: string) => {
    // Call API to mark as read
    markAsReadMutation(
      {
        url: `notifications/${id}/read`,
        method: "patch",
        values: {},
      },
      {
        onSuccess: () => {
          // Update local store
          markAsRead(id);
          // Emit socket event
          markNotificationAsRead(id);
          // Refetch to ensure consistency
          refetchNotifications();
        },
        onError: error => {
          console.error("Failed to mark notification as read:", error);
          message.error("Failed to mark notification as read");
        },
      }
    );
  };

  const handleMarkGroupAsRead = (originalIds: string[]) => {
    // Mark all notifications in the group as read
    originalIds.forEach(id => {
      markAsReadMutation(
        {
          url: `notifications/${id}/read`,
          method: "patch",
          values: {},
        },
        {
          onSuccess: () => {
            // Update local store
            markAsRead(id);
            // Emit socket event
            markNotificationAsRead(id);
          },
          onError: error => {
            console.error("Failed to mark notification as read:", error);
          },
        }
      );
    });
    // Refetch to ensure consistency
    setTimeout(() => {
      refetchNotifications();
    }, 500);
  };

  const handleNotificationClick = (notification: any) => {
    // Check if this is a grouped notification
    if (notification.isGrouped && notification.originalIds) {
      // Mark all notifications in the group as read
      handleMarkGroupAsRead(notification.originalIds);
    } else {
      // Handle single notification
      handleMarkAsRead(notification.id);
    }

    if (notification.conversationId) {
      setOpen(false);
      router.push(`/conversations/${notification.conversationId}`);
    }
  };

  const handleMarkAllAsRead = () => {
    if (!session?.user?.id) {
      message.error("User session not found");
      return;
    }

    // Call API to mark all as read
    markAllAsReadMutation(
      {
        url: `notifications/user/${session.user.id}/read-all`,
        method: "patch",
        values: {},
      },
      {
        onSuccess: () => {
          // Update local store
          markAllAsRead();
          // Refetch to ensure consistency
          refetchNotifications();
          message.success("All notifications marked as read");
        },
        onError: error => {
          console.error("Failed to mark all notifications as read:", error);
          message.error("Failed to mark all notifications as read");
        },
      }
    );
  };

  const handleDeleteNotification = (id: string, title: string) => {
    Modal.confirm({
      title: "Delete Notification",
      content: `Are you sure you want to delete this notification: "${title}"?`,
      okText: "Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        deleteNotificationMutation(
          {
            url: `notifications/${id}`,
            method: "delete",
            values: {},
          },
          {
            onSuccess: () => {
              // Remove from local store
              removeNotification(id);
              // Refetch to ensure consistency
              refetchNotifications();
              message.success("Notification deleted");
            },
            onError: error => {
              console.error("Failed to delete notification:", error);
              message.error("Failed to delete notification");
            },
          }
        );
      },
    });
  };

  const handleClearAll = () => {
    if (!session?.user?.id) {
      message.error("User session not found");
      return;
    }

    Modal.confirm({
      title: "Clear All Notifications",
      content: `Are you sure you want to delete all ${notifications.length} notifications? This action cannot be undone.`,
      okText: "Clear All",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        deleteAllNotificationsMutation(
          {
            url: `notifications/user/${session.user.id}/all`,
            method: "delete",
            values: {},
          },
          {
            onSuccess: () => {
              // Clear local store
              clearAll();
              // Refetch to ensure consistency
              refetchNotifications();
              message.success("All notifications cleared");
            },
            onError: error => {
              console.error("Failed to clear all notifications:", error);
              message.error("Failed to clear all notifications");
            },
          }
        );
      },
    });
  };

  const handleScroll = useCallback(
    (
      e: React.UIEvent<HTMLDivElement>,
      type: "assign" | "message" | "system"
    ) => {
      const target = e.currentTarget;
      const { scrollTop, scrollHeight, clientHeight } = target;
      if (scrollHeight - scrollTop <= clientHeight + 10 && !isLoadingMore) {
        setIsLoadingMore(true);
        setTimeout(() => {
          if (type === "assign") {
            setVisibleAssignCount(prev => prev + 10);
          } else if (type === "message") {
            setVisibleMessageCount(prev => prev + 10);
          } else if (type === "system") {
            setVisibleSystemCount(prev => prev + 10);
          }
          setIsLoadingMore(false);
        }, 500);
      }
    },
    [isLoadingMore]
  );

  const renderNotificationList = (
    notificationList: INotification[],
    type: "assign" | "message" | "system"
  ) => {
    const visibleCount =
      type === "assign"
        ? visibleAssignCount
        : type === "message"
        ? visibleMessageCount
        : visibleSystemCount;
    const visibleNotifications = notificationList.slice(0, visibleCount);
    if (notificationList.length === 0) {
      return (
        <Empty
          description="No notifications"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          style={{ padding: "40px 20px" }}
        />
      );
    }
    return (
      <div
        style={{ maxHeight: 400, overflowY: "auto" }}
        onScroll={e => handleScroll(e, type)}
      >
        <List
          dataSource={visibleNotifications}
          renderItem={notification => (
            <List.Item
              style={{
                padding: "12px 16px",
                backgroundColor: isDark
                  ? (notification as any).unreadCount > 0
                    ? "#262626"
                    : "#141414"
                  : (notification as any).unreadCount > 0
                  ? "#f6ffed"
                  : "#fff",
                borderLeft:
                  (notification as any).unreadCount > 0
                    ? "3px solid #52c41a"
                    : "none",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
              onClick={() => handleNotificationClick(notification)}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = isDark
                  ? "#1f1f1f"
                  : "#f5f5f5";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = isDark
                  ? (notification as any).unreadCount > 0
                    ? "#262626"
                    : "#141414"
                  : (notification as any).unreadCount > 0
                  ? "#f6ffed"
                  : "#fff";
              }}
              actions={[
                <Button
                  key="read"
                  type="text"
                  size="small"
                  icon={
                    (notification as any).unreadCount > 0 ? (
                      <CheckOutlined />
                    ) : (
                      <EyeOutlined />
                    )
                  }
                  onClick={e => {
                    e.stopPropagation();
                    if (
                      (notification as any).isGrouped &&
                      (notification as any).originalIds
                    ) {
                      handleMarkGroupAsRead((notification as any).originalIds);
                    } else {
                      handleMarkAsRead(notification.id);
                    }
                  }}
                  loading={isMarkingAsRead}
                  disabled={isMarkingAsRead}
                />,
                <Button
                  key="delete"
                  type="text"
                  size="small"
                  icon={<DeleteOutlined />}
                  onClick={e => {
                    e.stopPropagation();
                    if (
                      (notification as any).isGrouped &&
                      (notification as any).originalIds
                    ) {
                      // Handle deletion of grouped notifications
                      Modal.confirm({
                        title: "Delete Grouped Notifications",
                        content: `Are you sure you want to delete all ${
                          (notification as any).totalCount
                        } notifications in this conversation?`,
                        okText: "Delete All",
                        okType: "danger",
                        cancelText: "Cancel",
                        onOk: () => {
                          (notification as any).originalIds.forEach(
                            (id: string) => {
                              deleteNotificationMutation(
                                {
                                  url: `notifications/${id}`,
                                  method: "delete",
                                  values: {},
                                },
                                {
                                  onSuccess: () => {
                                    removeNotification(id);
                                  },
                                  onError: error => {
                                    console.error(
                                      "Failed to delete notification:",
                                      error
                                    );
                                  },
                                }
                              );
                            }
                          );
                          setTimeout(() => {
                            refetchNotifications();
                            message.success(
                              `${
                                (notification as any).totalCount
                              } notifications deleted`
                            );
                          }, 500);
                        },
                      });
                    } else {
                      handleDeleteNotification(
                        notification.id,
                        getNotificationTitle(notification)
                      );
                    }
                  }}
                  loading={isDeletingNotification}
                  disabled={isDeletingNotification}
                  danger
                />,
              ]}
            >
              <List.Item.Meta
                avatar={
                  <Avatar
                    icon={getNotificationIcon(notification.type)}
                    style={{ backgroundColor: isDark ? "#1f1f1f" : "#f5f5f5" }}
                  />
                }
                title={
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text strong={(notification as any).unreadCount > 0}>
                      {getNotificationTitle(notification)}
                    </Text>
                    {(notification as any).isGrouped && (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        {(notification as any).unreadCount > 0 && (
                          <Badge
                            count={`${(notification as any).unreadCount} new`}
                            style={{
                              backgroundColor: "#52c41a",
                              fontSize: "10px",
                              height: "16px",
                              lineHeight: "16px",
                              minWidth: "16px",
                              padding: "0 4px",
                            }}
                          />
                        )}
                        <Badge
                          count={`${(notification as any).totalCount} total`}
                          style={{
                            backgroundColor: "#1890ff",
                            fontSize: "10px",
                            height: "16px",
                            lineHeight: "16px",
                            minWidth: "16px",
                            padding: "0 4px",
                          }}
                        />
                      </div>
                    )}
                  </div>
                }
                description={
                  <div>
                    <Text type="secondary">{notification.content}</Text>
                    {(notification as any).isGrouped &&
                      (notification as any).groupedNotifications && (
                        <div style={{ marginTop: "4px" }}>
                          <Text
                            type="secondary"
                            style={{ fontSize: "11px", fontStyle: "italic" }}
                          >
                            Latest:{" "}
                            {(notification as any).groupedNotifications[0]
                              ?.content || "New message"}
                          </Text>
                        </div>
                      )}
                    <br />
                    <Text type="secondary" style={{ fontSize: "12px" }}>
                      {formatTimeAgo(notification.createdAt)}
                    </Text>
                  </div>
                }
              />
            </List.Item>
          )}
        />
        {/* Load more indicator */}
        {notificationList.length > visibleCount && (
          <div
            style={{
              textAlign: "center",
              padding: "16px 12px",
              borderTop: "1px solid #f0f0f0",
              backgroundColor: isDark ? "#141414" : "#fafafa",
              position: "sticky",
              bottom: 0,
            }}
          >
            {isLoadingMore ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
              >
                <div
                  style={{
                    width: "16px",
                    height: "16px",
                    border: "2px solid #f3f3f3",
                    borderTop: "2px solid #1890ff",
                    borderRadius: "50%",
                    animation: "spin 1s linear infinite",
                  }}
                ></div>
                <Text type="secondary">Loading more...</Text>
              </div>
            ) : (
              <div>
                <Text type="secondary" style={{ fontSize: "12px" }}>
                  Scroll down to load more
                </Text>
                <br />
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <Dropdown
      menu={{
        items: [
          {
            key: "notifications",
            label: (
              <Card
                style={{
                  width: maxWidth,
                  zIndex: 1000,
                  maxHeight: 600,
                  overflow: "hidden",
                  boxShadow:
                    "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
                  backgroundColor: isDark ? "#141414" : "#fff",
                }}
                bodyStyle={{ padding: 0 }}
                onClick={e => e.stopPropagation()}
              >
                {/* Header */}
                <div
                  style={{
                    padding: "12px 16px",
                    borderBottom: "1px solid #f0f0f0",
                    background: isDark ? "#141414" : "#fafafa",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Title level={5} style={{ margin: 0 }}>
                      Notifications
                      {totalUnreadCount > 0 && (
                        <Text type="danger" style={{ marginLeft: "4px" }}>
                          ({totalUnreadCount} unread)
                        </Text>
                      )}
                      {notifications.length > 0 && (
                        <Text
                          type="secondary"
                          style={{
                            fontSize: "12px",
                            marginLeft: "8px",
                            fontWeight: "normal",
                          }}
                        >
                          • {notifications.length} total
                        </Text>
                      )}
                    </Title>
                    <Space>
                      <Badge
                        status={isConnected ? "success" : "error"}
                        text={isConnected ? "Connected" : "Disconnected"}
                      />
                    </Space>
                  </div>
                </div>

                {/* Actions */}
                {notifications.length > 0 && (
                  <div
                    style={{
                      padding: "8px 16px",
                      borderBottom: "1px solid #f0f0f0",
                      background: isDark ? "#141414" : "#fff",
                    }}
                  >
                    <Space>
                      {totalUnreadCount > 0 && (
                        <Button
                          type="link"
                          size="small"
                          icon={<CheckOutlined />}
                          onClick={e => {
                            e.stopPropagation();
                            handleMarkAllAsRead();
                          }}
                          disabled={isMarkingAllAsRead}
                          loading={isMarkingAllAsRead}
                        >
                          Mark all as read
                        </Button>
                      )}
                      <Button
                        type="link"
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={e => {
                          e.stopPropagation();
                          handleClearAll();
                        }}
                        disabled={isDeletingAllNotifications}
                        loading={isDeletingAllNotifications}
                        danger
                      >
                        Clear all
                      </Button>
                    </Space>
                  </div>
                )}

                {/* Tabs */}
                <Tabs
                  activeKey={activeTab}
                  onChange={key => {
                    setActiveTab(key);
                  }}
                  style={{
                    padding: "0 12px 0 12px",
                  }}
                  onClick={e => e.stopPropagation()}
                  items={
                    isSuperAdmin
                      ? [
                          // Super admin only sees system notifications
                          {
                            key: "system",
                            label: (
                              <Space>
                                <SettingOutlined />
                                System
                                {systemUnreadCount > 0 && (
                                  <Badge
                                    count={systemUnreadCount}
                                    size="small"
                                  />
                                )}
                              </Space>
                            ),
                            children: renderNotificationList(
                              systemNotifications,
                              "system"
                            ),
                          },
                        ]
                      : [
                          // Regular tabs for admin and agent
                          {
                            key: "assign",
                            label: (
                              <Space>
                                <ExclamationCircleOutlined />
                                Need Assignment
                                {assignUnreadCount > 0 && (
                                  <Badge
                                    count={assignUnreadCount}
                                    size="small"
                                  />
                                )}
                              </Space>
                            ),
                            children: renderNotificationList(
                              assignNotifications,
                              "assign"
                            ),
                          },
                          // System tab for admin and agent
                          {
                            key: "system",
                            label: (
                              <Space>
                                <SettingOutlined />
                                System
                                {systemUnreadCount > 0 && (
                                  <Badge
                                    count={systemUnreadCount}
                                    size="small"
                                  />
                                )}
                              </Space>
                            ),
                            children: renderNotificationList(
                              systemNotifications,
                              "system"
                            ),
                          },
                          // Message tab only for agents
                          ...(isAgent
                            ? [
                                {
                                  key: "message",
                                  label: (
                                    <Space>
                                      <MessageOutlined />
                                      New Messages
                                      {messageUnreadCount > 0 && (
                                        <Badge
                                          count={messageUnreadCount}
                                          size="small"
                                        />
                                      )}
                                    </Space>
                                  ),
                                  children: renderNotificationList(
                                    messageNotifications,
                                    "message"
                                  ),
                                },
                              ]
                            : []),
                        ]
                  }
                />
              </Card>
            ),
          },
        ],
      }}
      trigger={["click"]}
      placement={placement}
      open={open}
      onOpenChange={setOpen}
      overlayStyle={{
        padding: 0,
        marginRight: "12px",
        marginTop: "8px",
      }}
      overlayClassName="!z-[999999] notification-panel-overlay"
      getPopupContainer={triggerNode =>
        triggerNode.parentElement || document.body
      }
    >
      <Button
        type="text"
        icon={
          <Badge count={totalUnreadCount} size="small" offset={[4, -4]}>
            <BellOutlined
              style={{
                fontSize: "18px",
                color:
                  totalUnreadCount > 0
                    ? isDark
                      ? "#40a9ff"
                      : "#1890ff"
                    : isDark
                    ? "#434343"
                    : "#8c8c8c",
              }}
            />
          </Badge>
        }
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "none",
          boxShadow: "none",
          transition: "all 0.2s ease",
        }}
        className="notification-bell"
      />
    </Dropdown>
  );
}

export default NotificationPanel;
