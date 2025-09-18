"use client";

import { useList } from "@refinedev/core";
import { useEffect, useMemo, useState } from "react";
import { DailyConversationMetric, ISite, SummaryStats } from "../../types";
import { AnalyticsCharts } from "./AnalyticsCharts";
import { AnalyticsFilters } from "./AnalyticsFilters";
import { AnalyticsSummary } from "./AnalyticsSummary";

export function AnalyticsPage() {
  const [selectedSite, setSelectedSite] = useState<string | undefined>();
  const [dateRange, setDateRange] = useState<string | undefined>();

  // Fetch sites for filter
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

  const { data: metricsData, isLoading: metricsLoading } =
    useList<DailyConversationMetric>({
      resource: "conversation-metrics",
      filters: selectedSite
        ? [
            { field: "siteId", operator: "eq", value: selectedSite },
            { field: "days", operator: "eq", value: dateRange ?? 7 },
          ]
        : [],
      sorters: [{ field: "date", order: "asc" }],
      pagination: { pageSize: 100 },
      queryOptions: {
        enabled: !!selectedSite,
      },
    });

  const metrics: DailyConversationMetric[] = metricsData?.data || [];

  const summaryStats: SummaryStats | null = useMemo(() => {
    if (!metrics.length) return null;

    const totalDuration = metrics.reduce(
      (sum, m) => sum + m.avgDuration * m.conversationCount,
      0
    );

    const totalConversations = metrics.reduce(
      (sum, m) => sum + m.conversationCount,
      0
    );

    const avgDuration = totalConversations
      ? totalDuration / totalConversations
      : 0;

    const totalHandoff = metrics.reduce((sum, m) => sum + m.handoffCount, 0);
    const totalAIResolved = metrics.reduce(
      (sum, m) => sum + m.aiResolvedCount,
      0
    );

    // const avgDuration =
    //   metrics.reduce((sum, m) => sum + m.avgDuration, 0) / metrics.length;

    return {
      totalConversations,
      avgDuration,
      aiResolvedRate: totalConversations
        ? Math.round((totalAIResolved / totalConversations) * 100)
        : 0,
      handoffRate: totalConversations
        ? Math.round((totalHandoff / totalConversations) * 100)
        : 0,
      conversationGrowth: 0,
    };
  }, [metrics]);

  return (
    <div style={{ padding: "24px" }}>
      <AnalyticsFilters
        sites={sites}
        selectedSite={selectedSite}
        onSiteChange={setSelectedSite}
        onDateRangeChange={setDateRange}
      />

      <AnalyticsSummary stats={summaryStats} />

      <AnalyticsCharts
        chartData={metrics}
        summaryStats={summaryStats}
        isLoading={metricsLoading}
      />
    </div>
  );
}
