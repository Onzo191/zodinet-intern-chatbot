"use client";

import { AccessControlProvider } from "@refinedev/core";
import { useSession } from "next-auth/react";
import { USER_ROLE } from "../constants";

type PermissionMap = {
  [resource: string]: string[];
};

const permissions: Record<string, PermissionMap> = {
  [USER_ROLE.SUPER_ADMIN]: {
    dashboard: ["list", "view"],
    analytics: ["list", "view"],
    users: ["list", "show", "edit", "create", "delete", "view"],
    organizations: ["list", "show", "edit", "create", "delete", "view"],
    // sites: ["list", "show", "edit", "create", "delete", "view"],
    // documents: ["list", "show", "edit", "create", "delete", "view"],
    // conversations: ["list", "show", "edit", "create", "delete", "view"],
  },
  [USER_ROLE.ADMIN]: {
    dashboard: ["list", "view"],
    analytics: ["list", "view"],
    sites: ["list", "show", "edit", "create", "delete", "view"],
    users: ["list", "show", "view"],
    documents: ["list", "show", "edit", "create", "delete", "view"],
    conversations: ["list", "show", "edit", "create", "delete", "view"],
    "product-cards": ["list", "show", "edit", "create", "delete", "view"],
    "knowledge-base-chunks": [
      "list",
      "show",
      "edit",
      "create",
      "delete",
      "view",
    ],
    crawler: ["list", "show", "edit", "create", "delete", "view"],
  },
  [USER_ROLE.AGENT]: {
    dashboard: ["list", "view"],
    analytics: ["list", "view"],
    sites: ["list", "show", "view"],
    conversations: ["list", "show", "edit", "view"],
  },
};

function isAllowed(role: string, resource: string, action: string): boolean {
  const rolePerms = permissions[role];
  if (!rolePerms) return false;

  const resourceActions = rolePerms[resource];
  if (!resourceActions) return false;

  return resourceActions.includes(action) || resourceActions.includes("*");
}

export const createAccessControlProvider = (): AccessControlProvider => {
  const { data: session } = useSession();

  return {
    can: async ({ resource, action }) => {
      const userRole = session?.user?.role;

      if (!userRole) {
        return { can: false, reason: "Not authenticated" };
      }

      if (!resource) {
        return { can: false, reason: "Resource not specified" };
      }

      const allowed = isAllowed(userRole, resource, action);

      if (!allowed) {
        return { can: false, reason: "Permission denied" };
      }

      return { can: true };
    },
    options: {
      buttons: {
        hideIfUnauthorized: true,
      },
    },
  };
};
