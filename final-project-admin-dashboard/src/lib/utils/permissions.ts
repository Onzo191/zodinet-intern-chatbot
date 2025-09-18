import { permissions } from "@/constants/permissions";

export function isAllowed(
  role: string | undefined,
  resource: string,
  action: string
) {
  if (!role) return false;

  const rolePerms = permissions[role];
  if (!rolePerms) return false;

  const resourceActions = rolePerms[resource];
  if (!resourceActions) return false;

  return resourceActions.includes(action) || resourceActions.includes("*");
}
