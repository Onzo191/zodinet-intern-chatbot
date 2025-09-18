"use client";

import { DashboardAnalyticsCharts } from "@/components/dashboard/DashboardAnalyticsCharts";
import { DashboardAnalyticsFilters } from "@/components/dashboard/DashboardAnalyticsFilters";
import { DashboardAnalyticsSummary } from "@/components/dashboard/DashboardAnalyticsSummary";
import { DailyConversationMetric, ISite, SummaryStats } from "@/types";
import { useList } from "@refinedev/core";
import { useEffect, useMemo, useState } from "react";

export default function DashboardPage() {
  const [selectedSite, setSelectedSite] = useState<string | undefined>();
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("daily");

  // --- Load sites ---
  const { data: sitesData } = useList<ISite>({
    resource: "sites",
    pagination: { pageSize: 100 },
  });
  const sites = sitesData?.data || [];

  useEffect(() => {
    if (!selectedSite && sites.length > 0) {
      setSelectedSite(sites[0].id);
    }
  }, [sites, selectedSite]);

  // --- Load conversation metrics + merge token usage ---
  const { data: convData, isLoading: convLoading } =
    useList<DailyConversationMetric>({
      resource: "conversation-metrics",
      filters: selectedSite
        ? [
            { field: "siteId", operator: "eq", value: selectedSite },
            { field: "days", operator: "eq", value: 30 },
            { field: "period", operator: "eq", value: period },
          ]
        : undefined,
    });

  const conversationMetrics = convData?.data || [];
  const loading = convLoading;

  // --- Compute summary stats ---
  const summaryStats: SummaryStats | null = useMemo(() => {
    if (!conversationMetrics.length) return null;

    const totalConversations = conversationMetrics.reduce(
      (sum, m) => sum + (m.conversationCount ?? 0),
      0
    );
    const totalMessages = conversationMetrics.reduce(
      (sum, m) => sum + (m.messageCount ?? 0),
      0
    );
    const totalTokenUsage = conversationMetrics.reduce(
      (sum, m) => sum + (m.totalTokenUsage ?? 0),
      0
    );
    const avgTokenPerMessage = totalMessages
      ? totalTokenUsage / totalMessages
      : 0;
    const avgTokensPerConversation = totalConversations
      ? totalTokenUsage / totalConversations
      : 0;

    let conversationGrowth = 0;
    if (conversationMetrics.length > 1) {
      const last =
        conversationMetrics[conversationMetrics.length - 1].conversationCount ??
        0;
      const prev =
        conversationMetrics[conversationMetrics.length - 2].conversationCount ??
        0;
      conversationGrowth = prev ? ((last - prev) / prev) * 100 : 0;
    }

    return {
      totalConversations,
      totalTokenUsage,
      avgTokenPerMessage,
      avgTokensPerConversation,
      conversationGrowth,
      avgDuration:
        conversationMetrics.reduce((sum, m) => sum + (m.avgDuration ?? 0), 0) /
        conversationMetrics.length,
      aiResolvedRate:
        conversationMetrics.reduce(
          (sum, m) => sum + (m.aiResolvedRate ?? 0),
          0
        ) / conversationMetrics.length,
      handoffRate:
        conversationMetrics.reduce((sum, m) => sum + (m.handoffRate ?? 0), 0) /
        conversationMetrics.length,
    };
  }, [conversationMetrics]);

  return (
    <div style={{ padding: "24px" }}>
      <DashboardAnalyticsFilters
        sites={sites}
        selectedSite={selectedSite}
        onSiteChange={setSelectedSite}
        period={period}
        onPeriodChange={setPeriod}
      />

      <DashboardAnalyticsSummary stats={summaryStats} />

      <DashboardAnalyticsCharts
        chartData={conversationMetrics}
        summaryStats={summaryStats}
        isLoading={loading}
        viewMode={period}
      />
    </div>
  );
}
