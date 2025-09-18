"use client";

import { SOCKET_EVENTS } from "@/constants/socket-events";
import { socketManager } from "@/lib/socket-manager";
import { DocumentStatus, EmbeddingStatus } from "@/types";
import { useSession } from "next-auth/react";
import { useEffect } from "react";

interface DocumentNotificationPayload {
  siteId: string;
  documentId: string;
  filename: string;
  processedAt: Date;
  userId: string;
  action: "upload" | "embedding";
  status: DocumentStatus | EmbeddingStatus;
  error?: string;
}

interface UseDocumentEventsProps {
  onDocumentUpdate?: () => void;
  onDocumentUploadPending?: (data: DocumentNotificationPayload) => void;
  onDocumentUploadProcessing?: (data: DocumentNotificationPayload) => void;
  onDocumentUploadReady?: (data: DocumentNotificationPayload) => void;
  onDocumentUploadFailed?: (data: DocumentNotificationPayload) => void;
  onDocumentEmbeddingPending?: (data: DocumentNotificationPayload) => void;
  onDocumentEmbeddingProcessing?: (data: DocumentNotificationPayload) => void;
  onDocumentEmbeddingCompleted?: (data: DocumentNotificationPayload) => void;
  onDocumentEmbeddingFailed?: (data: DocumentNotificationPayload) => void;
}

export function useDocumentEvents({
  onDocumentUpdate,
  onDocumentUploadPending,
  onDocumentUploadProcessing,
  onDocumentUploadReady,
  onDocumentUploadFailed,
  onDocumentEmbeddingPending,
  onDocumentEmbeddingProcessing,
  onDocumentEmbeddingCompleted,
  onDocumentEmbeddingFailed,
}: UseDocumentEventsProps = {}) {
  const { data: session } = useSession();

  useEffect(() => {
    if (!session?.user?.id || !socketManager) {
      console.log("🔌 Document events listener not initialized:", {
        hasSession: !!session?.user?.id,
        hasSocketManager: !!socketManager,
      });
      return;
    }

    console.log("🔌 Setting up document events listener");

    const handleDocumentNotification = (notification: any) => {
      console.log("📄 Received notification:", notification);

      // Check if this is a document-related notification
      if (!notification.action || !notification.status) {
        console.log("📄 Not a document notification - missing action/status");
        return; // Not a document notification
      }

      if (
        notification.action !== "upload" &&
        notification.action !== "embedding"
      ) {
        console.log(
          "📄 Not a document notification - action:",
          notification.action
        );
        return;
      }

      const data: DocumentNotificationPayload = notification;
      console.log("📄 Processing document notification:", {
        action: data.action,
        status: data.status,
        filename: data.filename,
        documentId: data.documentId,
      });

      // Call general update callback
      if (onDocumentUpdate) {
        onDocumentUpdate();
      }

      // Handle upload events
      if (data.action === "upload") {
        switch (data.status) {
          case DocumentStatus.PENDING:
            console.log("📤 Document upload pending:", data.filename);
            onDocumentUploadPending?.(data);
            break;
          case DocumentStatus.PROCESSING:
            console.log("⚙️ Document upload processing:", data.filename);
            onDocumentUploadProcessing?.(data);
            break;
          case DocumentStatus.READY:
            console.log("✅ Document upload ready:", data.filename);
            onDocumentUploadReady?.(data);
            break;
          case DocumentStatus.FAILED:
            console.log(
              "❌ Document upload failed:",
              data.filename,
              data.error
            );
            onDocumentUploadFailed?.(data);
            break;
        }
      }

      // Handle embedding events
      else if (data.action === "embedding") {
        switch (data.status) {
          case EmbeddingStatus.PENDING:
            console.log("📤 Document embedding pending:", data.filename);
            onDocumentEmbeddingPending?.(data);
            break;
          case EmbeddingStatus.PROCESSING:
            console.log("⚙️ Document embedding processing:", data.filename);
            onDocumentEmbeddingProcessing?.(data);
            break;
          case EmbeddingStatus.COMPLETED:
            console.log("✅ Document embedding completed:", data.filename);
            onDocumentEmbeddingCompleted?.(data);
            break;
          case EmbeddingStatus.FAILED:
            console.log(
              "❌ Document embedding failed:",
              data.filename,
              data.error
            );
            onDocumentEmbeddingFailed?.(data);
            break;
        }
      }
    };

    const unsubscribe = socketManager.on(
      SOCKET_EVENTS.NOTIFICATION.NEW,
      handleDocumentNotification
    );

    return () => {
      console.log("🔌 Cleaning up document events listener");
      unsubscribe();
    };
  }, [
    session?.user?.id,
    onDocumentUpdate,
    onDocumentUploadPending,
    onDocumentUploadProcessing,
    onDocumentUploadReady,
    onDocumentUploadFailed,
    onDocumentEmbeddingPending,
    onDocumentEmbeddingProcessing,
    onDocumentEmbeddingCompleted,
    onDocumentEmbeddingFailed,
  ]);
}
