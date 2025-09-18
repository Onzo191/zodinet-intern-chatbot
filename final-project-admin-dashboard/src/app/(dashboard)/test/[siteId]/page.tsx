"use client";
import {
  CrawlerResponse,
  useCrawlerSocket,
} from "@/hooks/socket/use-crawler-socket";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  LinkOutlined,
  LoadingOutlined,
  PlayCircleOutlined,
  RobotOutlined,
} from "@ant-design/icons";
import { useCustomMutation } from "@refinedev/core";
import { Badge, Button, Card, Progress, Tabs, Typography } from "antd";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import UrlInput from "@/components/sites/crawler/url-input";
import { useSocketContext } from "@/contexts/socket-context";

type CrawlerStatus = "idle" | "pending" | "processing" | "completed" | "failed";
type CrawlerTab = "single" | "auto";

const { Title, Text } = Typography;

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
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export default function TestPage() {
  const { siteId }: { siteId: string } = useParams();
  const { isConnected } = useSocketContext();

  const [crawlerStatus, setCrawlerStatus] = useState<CrawlerStatus>("idle");
  const [crawlerData, setCrawlerData] = useState<CrawlerResponse | null>(null);
  const [fullUrl, setFullUrl] = useState("https://www.zodinet.com");
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<CrawlerTab>("single");

  const { mutate, isPending: isLoading } = useCustomMutation();

  // Clear error when URL changes
  useEffect(() => {
    if (error) setError(null);
  }, [fullUrl, error]);

  // Reset status when tab changes
  useEffect(() => {
    setCrawlerStatus("idle");
    setCrawlerData(null);
    setError(null);
  }, [activeTab]);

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
  }, [siteId, isConnected, handleJoinCrawlerRoom, handleLeaveCrawlerRoom]);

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
    <div className="w-auto mx-auto p-6">
      <div className="mb-6">
        <Title level={3} className="!mb-2">
          Awesome Crawler
        </Title>
        <Text type="secondary">
          Test your website crawling with single URL or auto-discovery mode
        </Text>
      </div>

      {/* Crawler Status */}
      <Card className="!mb-4 shadow-sm border-0">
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
      <Card className="shadow-sm border-0">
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
