"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import {
  LogoutOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import type { RefineThemedLayoutV2HeaderProps } from "@refinedev/antd";
import { useGetIdentity, useLogout } from "@refinedev/core";
import {
  Layout as AntdLayout,
  Avatar,
  Dropdown,
  MenuProps,
  Space,
  Switch,
  theme,
  Tooltip,
  Typography,
} from "antd";
import { useRouter } from "next/navigation";
import React, { useContext } from "react";
import { NotificationPanel } from "../notification-panel";

const { Text } = Typography;
const { useToken } = theme;

type IUser = {
  id: number;
  role: string;
  email: string;
  name: string;
  image: string;
};

// Helper function to truncate text
const truncateText = (text: string, maxLength: number) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
};

export const Header: React.FC<RefineThemedLayoutV2HeaderProps> = ({
  sticky,
}) => {
  const { token } = useToken();
  const { data: user } = useGetIdentity<IUser>();
  const { mode, setMode } = useContext(ColorModeContext);
  const { mutate: logout } = useLogout();
  const router = useRouter();

  const handleMenuClick = ({ key }: { key: string }) => {
    switch (key) {
      case "profile":
        router.push("/profile");
        break;
      case "settings":
        router.push("/settings");
        break;
      case "logout":
        logout();
        break;
    }
  };

  const userHeaderItem = {
    key: "user-header",
    type: "group" as const,
    label: (
      <div
        style={{
          padding: "8px 12px",
          width: "280px",
          maxWidth: "calc(100vw - 40px)",
          minWidth: "200px",
        }}
      >
        <Space align="start" size={12}>
          {user?.image ? (
            <Avatar src={user.image} size={48} />
          ) : (
            <Avatar size={48}>src{`img/default-avatar.jpg`}</Avatar>
          )}
          <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
            <Tooltip
              title={user?.name && user.name.length > 20 ? user.name : null}
              placement="topLeft"
            >
              <Text
                strong
                style={{
                  display: "block",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontSize: "14px",
                  lineHeight: "20px",
                  maxWidth: "100%",
                  wordBreak: "break-all",
                }}
              >
                {user?.name ? truncateText(user.name, 25) : ""}
              </Text>
            </Tooltip>
            <Tooltip
              title={user?.email && user.email.length > 25 ? user.email : null}
              placement="bottomLeft"
            >
              <Text
                type="secondary"
                style={{
                  display: "block",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontSize: "12px",
                  lineHeight: "16px",
                  maxWidth: "100%",
                  wordBreak: "break-all",
                }}
              >
                {user?.email ? truncateText(user.email, 30) : ""}
              </Text>
            </Tooltip>
          </div>
        </Space>
      </div>
    ),
  };

  const menuItems: MenuProps["items"] = [
    userHeaderItem,
    {
      type: "divider",
    },
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Profile",
    },
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: "Settings",
    },
    {
      type: "divider",
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      danger: true,
    },
  ];

  const headerStyles: React.CSSProperties = {
    backgroundColor: token.colorBgElevated,
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    padding: "0px 24px",
    height: "64px",
  };

  if (sticky) {
    headerStyles.position = "sticky";
    headerStyles.top = 0;
    headerStyles.zIndex = 1;
  }

  return (
    <AntdLayout.Header style={headerStyles}>
      <Space>
        <Switch
          checkedChildren="🌛"
          unCheckedChildren="🔆"
          onChange={() => setMode(mode === "light" ? "dark" : "light")}
          defaultChecked={mode === "dark"}
        />

        <Space
          style={{
            marginLeft: "8px",
            display: "flex",
            alignItems: "center",
            height: "64px",
          }}
          size="middle"
          align="center"
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
            }}
          >
            <NotificationPanel placement="bottomRight" />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
            }}
          >
            <Dropdown
              menu={{ items: menuItems, onClick: handleMenuClick }}
              placement="bottomRight"
              trigger={["click"]}
              overlayStyle={{
                width: "300px",
                maxWidth: "calc(100vw - 20px)",
              }}
            >
              {user?.image ? (
                <Avatar
                  src={user.image}
                  alt={user.name}
                  style={{ cursor: "pointer" }}
                />
              ) : (
                user?.name && (
                  <Avatar style={{ cursor: "pointer" }}>
                    {user.name
                      .split(" ")
                      .map(n => n[0])
                      .join("")
                      .toUpperCase()}
                  </Avatar>
                )
              )}
            </Dropdown>
          </div>
        </Space>
      </Space>
    </AntdLayout.Header>
  );
};
