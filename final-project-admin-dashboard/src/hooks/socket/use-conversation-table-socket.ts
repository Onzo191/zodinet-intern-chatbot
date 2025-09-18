"use client";

import { SOCKET_EVENTS } from "@/constants/socket-events";
import { useSocketContext } from "@/contexts/socket-context";
import { socketManager } from "@/lib/socket-manager";
import { IConversation } from "@/types/entities";
import { useEffect, useRef } from "react";

interface UseConversationTableSocketProps {
  currentUser?: {
    id: string;
    name: string;
    email?: string;
    organizationId?: string;
  };
  onNewConversation?: (conversation: IConversation) => void;
  onUserStatusChange?: (onlineUsers: string[]) => void;
  onRefreshUserStatusList?: (onlineUsers: string[]) => void;
}

export function useConversationTableSocket({
  currentUser,
  onNewConversation,
  onUserStatusChange,
  onRefreshUserStatusList,
}: UseConversationTableSocketProps) {
  const callbackRef = useRef(onNewConversation);
  const { isConnected } = useSocketContext();

  useEffect(() => {
    if (!isConnected) {
      return;
    }
    if (!currentUser?.organizationId) return;

    const orgId = currentUser.organizationId;
    socketManager.emit(SOCKET_EVENTS.TABLE.JOIN_ORG, orgId);

    const unsub = socketManager.on(SOCKET_EVENTS.TABLE.NEW, (data: any) => {
      if (data?.type === SOCKET_EVENTS.CONVERSATION.ASSIGNED) {
        callbackRef.current?.(data);
      } else if (data?.type === SOCKET_EVENTS.CONVERSATION.NEW) {
        callbackRef.current?.(data);
      }
    });

    return () => {
      unsub();
    };
  }, [isConnected]);

  // Update callback ref when it changes
  useEffect(() => {
    callbackRef.current = onNewConversation;

    const unsubscribeUsersStatus = socketManager.on(
      SOCKET_EVENTS.USER_STATUS.CHANGE,
      (data: string[]) => {
        onUserStatusChange?.(data);
      }
    );

    const unsubscribeRefresh = socketManager.on(
      SOCKET_EVENTS.USER_STATUS.GET_ONLINE_USERS,
      (data: string[]) => {
        onRefreshUserStatusList?.(data);
      }
    );

    return () => {
      unsubscribeUsersStatus();
      unsubscribeRefresh();
    };
  }, [onNewConversation, onUserStatusChange]);

  function getOnlineUsers(organizationId = currentUser?.organizationId) {
    if (!organizationId) return;
    socketManager.emit(
      SOCKET_EVENTS.USER_STATUS.GET_ONLINE_USERS,
      organizationId
    );
  }

  return { getOnlineUsers };
}
