import { SOCKET_EVENTS } from "@/constants/socket-events";
import { socketManager } from "@/lib/socket-manager";
import { useEffect } from "react";

export interface CrawlJobData {
  siteId: string;
  [key: string]: any;
}

export interface CrawlerResponse {
  jobData: CrawlJobData;
  [key: string]: any;
}

interface UseCrawlerSocketProps {
  siteId: string;
  onPending?: (data: CrawlerResponse) => void;
  onProcessing?: (data: CrawlerResponse) => void;
  onCompleted?: (data: CrawlerResponse) => void;
  onFailed?: (data: CrawlerResponse) => void;
}

export function useCrawlerSocket({
  siteId,
  onPending,
  onProcessing,
  onCompleted,
  onFailed,
}: UseCrawlerSocketProps) {
  useEffect(() => {
    // Subscribe to all crawler events
    const unsubscribePending = socketManager.on(
      SOCKET_EVENTS.CRAWLER.PENDING,
      (data: CrawlerResponse) => {
        onPending?.(data);
      }
    );

    const unsubscribeProcessing = socketManager.on(
      SOCKET_EVENTS.CRAWLER.PROCESSING,
      (data: CrawlerResponse) => {
        onProcessing?.(data);
      }
    );

    const unsubscribeCompleted = socketManager.on(
      SOCKET_EVENTS.CRAWLER.COMPLETED,
      (data: CrawlerResponse) => {
        onCompleted?.(data);
      }
    );

    const unsubscribeFailed = socketManager.on(
      SOCKET_EVENTS.CRAWLER.FAILED,
      (data: CrawlerResponse) => {
        onFailed?.(data);
      }
    );

    // Cleanup function
    return () => {
      unsubscribePending();
      unsubscribeProcessing();
      unsubscribeCompleted();
      unsubscribeFailed();
    };
  }, [siteId, onPending, onProcessing, onCompleted, onFailed]);

  const handleJoinCrawlerRoom = () => {
    socketManager.emit(SOCKET_EVENTS.CRAWLER.JOIN, { siteId });
  };

  const handleLeaveCrawlerRoom = () => {
    socketManager.emit(SOCKET_EVENTS.CRAWLER.LEAVE, { siteId });
  };

  return {
    handleJoinCrawlerRoom,
    handleLeaveCrawlerRoom,
  };
}
