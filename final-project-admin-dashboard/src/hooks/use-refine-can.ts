import { CanParams, useCan as useRefineCanCore } from "@refinedev/core";
import { useSession } from "next-auth/react";

export function useRefineCan(
  args: CanParams & { params?: Record<string, any> }
) {
  const { data: session } = useSession();
  const roles = session?.user?.roles ?? [];

  return useRefineCanCore({
    ...args,
    params: { ...(args?.params ?? {}), roles },
  });
}
