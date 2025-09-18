"use client";
import {
  CrawlerResponse,
  useCrawlerSocket,
} from "@/hooks/socket/use-crawler-socket";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  InfoCircleOutlined,
  LinkOutlined,
  LoadingOutlined,
  PlayCircleOutlined,
  RobotOutlined,
} from "@ant-design/icons";
import { useCustomMutation } from "@refinedev/core";
import { Alert, Badge, Button, Card, Progress, Tabs, Typography } from "antd";
import { useCallback, useEffect, useMemo, useState } from "react";
import { z } from "zod";

import UrlInput from "@/components/sites/crawler/url-input";
import { useSocketContext } from "@/contexts/socket-context";

type CrawlerStatus = "idle" | "pending" | "processing" | "completed" | "failed";
type CrawlerTab = "single" | "auto";

const { Text } = Typography;

const urlSchema = z.url();

const STATUS_CONFIG: Record<
  CrawlerStatus,
  { color: string; icon: React.ReactNode; text: string }
> = {
  idle: {
    color: "default",
    icon: <div className="w-2 h-2 bg-gray-400 rounded-full" />,
    text: "Ready",
  },
  pending: {
    color: "warning",
    icon: <LoadingOutlined className="text-yellow-500" />,
    text: "Pending",
  },
  processing: {
    color: "processing",
    icon: <LoadingOutlined className="text-blue-500" />,
    text: "Processing",
  },
  completed: {
    color: "success",
    icon: <CheckCircleOutlined className="text-green-500" />,
    text: "Completed",
  },
  failed: {
    color: "error",
    icon: <CloseCircleOutlined className="text-red-500" />,
    text: "Failed",
  },
} as const;

// URL validation helper
const isValidUrl = (url: string): boolean => {
  let testUrl = url.trim();
  if (!/^https?:\/\//i.test(testUrl)) {
    testUrl = "https://" + testUrl;
  }
  try {
    urlSchema.parse(testUrl);
    // Extra: check for at least one dot in hostname
    const { hostname } = new URL(testUrl);
    return hostname.includes(".");
  } catch {
    return false;
  }
};

interface SiteCrawlerTabProps {
  siteId: string;
}

export default function SiteCrawlerTab({ siteId }: SiteCrawlerTabProps) {
  const { isConnected } = useSocketContext();

  const [crawlerStatus, setCrawlerStatus] = useState<CrawlerStatus>("idle");
  const [crawlerData, setCrawlerData] = useState<CrawlerResponse | null>(null);
  const [fullUrl, setFullUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<CrawlerTab>("single");

  const { mutate, isPending: isLoading } = useCustomMutation();

  // =========  socket callbacks  ========= //
  const onPending = useCallback((data: CrawlerResponse) => {
    console.log("Socket onPending:", data);
    setCrawlerStatus("pending");
    setCrawlerData(data);
    setError(null);
  }, []);

  const onProcessing = useCallback((data: CrawlerResponse) => {
    console.log("Socket onProcessing:", data);
    setCrawlerStatus("processing");
    setCrawlerData(data);
  }, []);

  const onCompleted = useCallback((data: CrawlerResponse) => {
    console.log("Socket onCompleted:", data);
    setCrawlerStatus("completed");
    setCrawlerData(data);
  }, []);

  const onFailed = useCallback((data: CrawlerResponse) => {
    console.log("Socket onFailed:", data);
    setCrawlerStatus("failed");
    setCrawlerData(data);
    setError(data.error || "Crawling failed");
  }, []);

  const { handleJoinCrawlerRoom, handleLeaveCrawlerRoom } = useCrawlerSocket({
    siteId,
    onPending,
    onProcessing,
    onCompleted,
    onFailed,
  });

  // =========  socket connection  ========= //
  useEffect(() => {
    if (!isConnected) return;

    handleJoinCrawlerRoom();
    return handleLeaveCrawlerRoom;
  }, [siteId, isConnected]);

  // =========  form validation  ========= //
  const isFormValid = useMemo(() => {
    const trimmedUrl = fullUrl.trim();
    return trimmedUrl && isValidUrl(trimmedUrl);
  }, [fullUrl]);

  // =========  submit handler  ========= //
  const handleCrawl = useCallback(() => {
    const trimmedUrl = fullUrl.trim();

    if (!trimmedUrl) {
      setError("Please enter a URL");
      return;
    }

    if (!isValidUrl(trimmedUrl)) {
      setError("Please enter a valid URL");
      return;
    }

    setError(null);
    setCrawlerStatus("idle");

    mutate(
      {
        url: `crawler/${activeTab}`,
        method: "post",
        values: { url: trimmedUrl, siteId },
      },
      {
        onSuccess: () => {
          setCrawlerStatus("pending");
        },
        onError: (err: any) => {
          setCrawlerStatus("failed");
          setError(err?.message || "An unexpected error occurred");
        },
      }
    );
  }, [fullUrl, siteId, activeTab, mutate]);

  // =========  computed values  ========= //
  const statusConfig = useMemo(
    () => STATUS_CONFIG[crawlerStatus],
    [crawlerStatus]
  );

  const isProcessing = crawlerStatus === "processing";
  const isCompleted = crawlerStatus === "completed";

  // =========  tab configuration  ========= //
  const tabItems = useMemo(
    () => [
      {
        key: "single",
        label: (
          <span className="flex items-center gap-2">
            <LinkOutlined />
            Single URL
          </span>
        ),
        disabled: isProcessing,
        children: (
          <div className="space-y-4">
            <Alert
              message="Single URL Crawler"
              description={
                <div className="space-y-2">
                  <p>Crawl a specific webpage using the URL you provide.</p>
                  <ul className="list-disc list-inside text-sm space-y-1">
                    <li>Extract content from the specified webpage</li>
                    <li>Analyze page structure and metadata</li>
                    <li>Perfect for testing or crawling a specific page</li>
                  </ul>
                </div>
              }
              type="info"
              icon={<InfoCircleOutlined />}
              showIcon
              className="mb-4"
            />
            <div>
              <Text strong className="block mb-2">
                Target URL
              </Text>
              <UrlInput
                value={fullUrl}
                onChange={setFullUrl}
                disabled={isLoading || isProcessing}
              />
            </div>
            <Button
              type="primary"
              size="large"
              icon={<PlayCircleOutlined />}
              onClick={handleCrawl}
              loading={isLoading}
              disabled={!isFormValid || isProcessing}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400"
            >
              {isLoading ? "Starting..." : "Start Single Crawl"}
            </Button>
          </div>
        ),
      },
      {
        key: "auto",
        label: (
          <span className="flex items-center gap-2">
            <RobotOutlined />
            Auto Crawl
          </span>
        ),
        disabled: isProcessing,
        children: (
          <div className="space-y-4">
            <Alert
              message="Auto Crawler"
              description={
                <div className="space-y-2">
                  <p>Automatically crawl entire website from base URL.</p>
                  <ul className="list-disc list-inside text-sm space-y-1">
                    <li>Access website's sitemap to discover URLs</li>
                    <li>Crawl all pages found in the sitemap</li>
                    <li>Ideal for crawling entire websites automatically</li>
                  </ul>
                </div>
              }
              type="info"
              icon={<InfoCircleOutlined />}
              showIcon
              className="mb-4"
            />
            <div>
              <Text strong className="block mb-2">
                Base URL
              </Text>
              <UrlInput
                value={fullUrl}
                onChange={setFullUrl}
                disabled={isLoading || isProcessing}
              />
            </div>
            <Button
              type="primary"
              size="large"
              icon={<RobotOutlined />}
              onClick={handleCrawl}
              loading={isLoading}
              disabled={!isFormValid || isProcessing}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400"
            >
              {isLoading ? "Starting..." : "Start Auto Crawl"}
            </Button>
          </div>
        ),
      },
    ],
    [fullUrl, isLoading, isProcessing, isFormValid, handleCrawl]
  );

  return (
    <div className="w-auto mx-auto">
      {/* Crawler Status */}
      <Card className="!mb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {statusConfig.icon}
            <div>
              <Text className="text-lg font-medium">{statusConfig.text}</Text>
              {crawlerData?.message && (
                <div className="text-sm text-gray-500 mt-1">
                  {crawlerData.message}
                </div>
              )}
            </div>
          </div>
          {isProcessing && (
            <div className="w-32">
              <Progress
                percent={crawlerData?.progress || 0}
                size="small"
                status="active"
              />
            </div>
          )}
          {isCompleted && crawlerData?.totalPages && (
            <Badge
              count={`${crawlerData.totalPages} pages`}
              style={{ backgroundColor: "#52c41a" }}
            />
          )}
        </div>
      </Card>

      {/* Main Content */}
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={key => setActiveTab(key as CrawlerTab)}
          items={tabItems}
          size="large"
          className="crawler-tabs"
        />
      </Card>
    </div>
  );
}
