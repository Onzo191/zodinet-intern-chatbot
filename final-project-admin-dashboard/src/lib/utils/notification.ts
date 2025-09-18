import { playSound } from "./play-sound";

export async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) return false;

  if (Notification.permission === "default") {
    await Notification.requestPermission();
  }

  return Notification.permission === "granted";
}

export function showBrowserNotification({
  title,
  body,
  onClick,
}: {
  title: string;
  body: string;
  onClick?: () => void;
}) {
  if (Notification.permission !== "granted") return;

  const notification = new Notification(title, {
    body,
    icon: "/icon.png",
  });

  if (onClick) {
    notification.onclick = () => {
      window.focus();
      onClick();
    };
  }
}

/**
 * Simple notification function that always plays sound
 */
export function showNotificationWithSound({
  title,
  body,
  onClick,
}: {
  title: string;
  body: string;
  onClick?: () => void;
}) {
  // Always play notification sound
  playSound("/sounds/noti.mp3");

  // Show browser notification if permission granted
  if (Notification.permission === "granted") {
    showBrowserNotification({
      title,
      body,
      onClick,
    });
  }
}
