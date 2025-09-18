import { USER_ROLE } from "./role";

type PermissionMap = {
  [resource: string]: string[];
};

export const permissions: Record<string, PermissionMap> = {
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
    productCards: ["list", "show", "edit", "create", "delete", "view"],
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
