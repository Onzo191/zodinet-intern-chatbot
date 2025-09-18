"use client";

import { requestNotificationPermission } from "@/lib/utils/notification";
import { useEffect, useState } from "react";

export const useNotificationPermission = () => {
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [permissionRequested, setPermissionRequested] =
    useState<boolean>(false);

  useEffect(() => {
    // Check initial permission status
    if ("Notification" in window) {
      setHasPermission(Notification.permission === "granted");
      setPermissionRequested(Notification.permission !== "default");
    }
  }, []);

  const requestPermission = async () => {
    if (permissionRequested) return hasPermission;

    setPermissionRequested(true);
    const granted = await requestNotificationPermission();
    setHasPermission(granted);
    return granted;
  };

  const autoRequestPermission = async () => {
    // Only auto-request if not already decided
    if (!permissionRequested && "Notification" in window) {
      await requestPermission();
    }
  };

  return {
    hasPermission,
    permissionRequested,
    requestPermission,
    autoRequestPermission,
    isSupported: "Notification" in window,
  };
};
