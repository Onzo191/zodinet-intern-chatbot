"use client";
import { useSocketContext } from "@/contexts/socket-context";
import {
  CrawlerResponse,
  useCrawlerSocket,
} from "@/hooks/socket/use-crawler-socket";
import { useCustomMutation } from "@refinedev/core";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function TestPage() {
  const { siteId }: { siteId: string } = useParams();
  const { isConnected } = useSocketContext();
  const [crawlerStatus, setCrawlerStatus] = useState<string>("idle");
  const [crawlerData, setCrawlerData] = useState<CrawlerResponse | null>(null);

  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { mutate, isLoading } = useCustomMutation();

  const { handleJoinCrawlerRoom, handleLeaveCrawlerRoom } = useCrawlerSocket({
    siteId,
    onPending: data => {
      setCrawlerStatus("pending");
      setCrawlerData(data);
    },
    onProcessing: data => {
      setCrawlerStatus("processing");
      setCrawlerData(data);
    },
    onCompleted: data => {
      setCrawlerStatus("completed");
      setCrawlerData(data);
    },
    onFailed: data => {
      setCrawlerStatus("failed");
      setCrawlerData(data);
    },
  });

  useEffect(() => {
    if (!isConnected) return;
    handleJoinCrawlerRoom();

    return () => {
      handleLeaveCrawlerRoom();
    };
  }, [siteId, isConnected]);

  const getStatusColor = () => {
    switch (crawlerStatus) {
      case "pending":
        return "text-yellow-600";
      case "processing":
        return "text-blue-600";
      case "completed":
        return "text-green-600";
      case "failed":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const handleCrawl = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    mutate(
      {
        url: "crawler/single",
        method: "post",
        values: { url, siteId },
      },
      {
        onSuccess: () => {
          setUrl("");
          if (inputRef.current) inputRef.current.blur();
        },
        onError: (err: any) => {
          setError(err?.message || "Unknown error");
        },
      }
    );
  };

  return (
    <div className="p-4 border rounded-lg">
      <h3 className="text-lg font-semibold mb-2">Crawler Status</h3>
      {/* Crawler input form */}
      <form onSubmit={handleCrawl} className="mb-4 flex gap-2">
        <input
          ref={inputRef}
          type="url"
          required
          placeholder="Enter URL to crawl"
          className="border px-2 py-1 rounded flex-1"
          value={url}
          onChange={e => setUrl(e.target.value)}
          disabled={isLoading}
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-1 rounded disabled:opacity-50"
          disabled={isLoading || !url}
        >
          {isLoading ? "Crawling..." : "Start Crawl"}
        </button>
      </form>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <div className={`font-medium ${getStatusColor()}`}>
        Status: {crawlerStatus.toUpperCase()}
      </div>
      {crawlerData && (
        <div className="mt-2 text-sm text-gray-600">
          <p>Site ID: {crawlerData.jobData.siteId}</p>
        </div>
      )}
    </div>
  );
}
