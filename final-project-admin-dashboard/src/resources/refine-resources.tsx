import {
  BarChartOutlined,
  DashboardFilled,
  DatabaseOutlined,
  FileTextOutlined,
  GlobalOutlined,
  IdcardOutlined,
  MessageOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";

export const refineResources = [
  {
    name: "dashboard",
    list: "/dashboard",
    meta: {
      canDelete: false,
      icon: <DashboardFilled />,
      label: "Dashboard",
    },
  },
  {
    name: "analytics",
    list: "/analytics",
    meta: {
      canDelete: false,
      icon: <BarChartOutlined />,
      label: "Analytics",
    },
  },
  {
    name: "organizations",
    list: "/organizations",
    create: "/organizations/create",
    edit: "/organizations/edit/:id",
    show: "/organizations/show/:id",
    meta: {
      canDelete: true,
      icon: <TeamOutlined />,
      label: "Organizations",
    },
  },
  {
    name: "sites",
    list: "/sites",
    create: "/sites/create",
    edit: "/sites/edit/:id",
    show: "/sites/show/:id",
    meta: {
      canDelete: true,
      icon: <GlobalOutlined />,
      label: "Sites",
    },
  },
  {
    name: "users",
    list: "/users",
    create: "/users/create",
    edit: "/users/edit/:id",
    show: "/users/show/:id",
    meta: {
      canDelete: false,
      icon: <UserOutlined />,
      label: "Users",
    },
  },
  {
    name: "documents",
    list: "/documents",
    create: "/documents/create",
    edit: "/documents/edit/:id",
    show: "/documents/show/:id",
    meta: {
      canDelete: true,
      icon: <FileTextOutlined />,
      label: "Documents",
    },
  },
  {
    name: "conversations",
    list: "/conversations",
    create: "/conversations/create",
    edit: "/conversations/edit/:id",
    show: "/conversations/show/:id",
    meta: {
      canDelete: true, // Backend has DELETE endpoint
      icon: <MessageOutlined />,
      label: "Conversations",
    },
  },
  {
    name: "knowledge-base-chunks",
    list: "/knowledge-base-chunks",
    show: "/knowledge-base-chunks/show/:id",
    meta: {
      canDelete: true,
      icon: <DatabaseOutlined />,
      label: "Knowledge Base",
      hide: true,
    },
  },
  {
    name: "conversation-metrics",
    list: "/conversation-metrics",
    show: "/conversation-metrics/show/:id",
    create: "/conversation-metrics/create",
    edit: "/conversation-metrics/edit/:id",
    meta: {
      canDelete: false,
      icon: <BarChartOutlined />,
      label: "Metrics",
      hide: true, // Hide from sidebar since it's used internally by analytics
    },
  },
  {
    name: "product-cards",
    list: "/product-cards",
    show: "/product-cards/show/:id",
    create: "/product-cards/create",
    edit: "/product-cards/edit/:id",
    meta: {
      canDelete: true,
      icon: <IdcardOutlined />,
      label: "Product Cards",
      // hide: true,
    },
  },
  {
    name: "messages",
    list: "/messages",
    create: "/messages/create",
    edit: "/messages/edit/:id",
    show: "/messages/show/:id",
    meta: {
      canDelete: true,
      icon: <MessageOutlined />,
      label: "Messages",
      hide: true,
    },
  },

  {
    name: "notifications",
    list: "/notifications",
    meta: {
      canDelete: false,
      icon: <DatabaseOutlined />,
      label: "Notifications",
      hide: true,
    },
  },
  {
    name: "logs",
    list: "/logs",
    meta: {
      canDelete: false,
      icon: <DatabaseOutlined />,
      label: "Logs",
      hide: true, // Hide from sidebar since it's used internally
    },
  },
];
