"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import { useDebounceSearch } from "@/hooks/debounce/use-debounce-refine";
import { useDebounceValue } from "@/hooks/debounce/use-debounce-value";
import { useConversationTableSocket } from "@/hooks/socket/use-conversation-table-socket";
import { useList, useOne } from "@refinedev/core";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ConversationHandoverStatus,
  ConversationStatus,
  IConversation,
  ISite,
} from "../../types";
import { ConversationDetailsDrawer } from "./ConversationDetailsDrawer";
import { ConversationsFilters } from "./ConversationsFilters";
import { ConversationsHeader } from "./ConversationsHeader";
import { ConversationsTable } from "./ConversationsTable";
import { StatsCards } from "./StatsCards";

export function ConversationsPage() {
  const router = useRouter();
  const { mode } = useContext(ColorModeContext);

  const { data: session } = useSession();
  const currentUser = session?.user;

  // onlien users
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

  const [selectedSite, setSelectedSite] = useState<string | undefined>();
  const [searchText, setSearchText] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("all");
  const [currentSort, setCurrentSort] = useState<string>("newest");

  const [viewMode, setViewMode] = useState<"list" | "dashboard">("list");

  const debouncedSearchText = useDebounceValue(searchText, 300);

  const [viewDrawerOpen, setViewDrawerOpen] = useState(false);
  const [selectedConversation, setSelectedConversation] =
    useState<IConversation | null>(null);

  const { multiSearch, tableQueryResult, tableProps, setSorters, setCurrent } =
    useDebounceSearch<IConversation>({
      resource: "conversations",
      delay: 300,
      pagination: { pageSize: 20 },
      sorters: { initial: [{ field: "startedAt", order: "desc" }] },
      syncWithLocation: true,
    });

  // Get conversation statistics from the stats endpoint
  const { data: statsData } = useOne({
    resource: "conversations",
    id: "stats",
  });

  const { data: allConversationsStatsData, refetch: refetchStats } =
    useList<IConversation>({
      resource: "conversations",
      pagination: { pageSize: 10000 },
      filters: [
        ...(selectedSite
          ? [{ field: "siteId", operator: "eq" as const, value: selectedSite }]
          : []),
      ],
      queryOptions: { staleTime: 30000 },
    });  // Apply filters when search, site, or tab changes
  useEffect(() => {
    const filters = [
      ...(selectedSite
        ? [{ field: "siteId", operator: "eq" as const, value: selectedSite }]
        : []),
      ...(debouncedSearchText
        ? [
          {
            field: "visitorName",
            operator: "contains" as const,
            value: debouncedSearchText,
          },
          {
            field: "visitorEmail",
            operator: "contains" as const,
            value: debouncedSearchText,
          },
        ]
        : []),
      // Tab-based filters
      ...(activeTab === "waiting"
        ? [
          {
            field: "handoverStatus",
            operator: "eq" as const,
            value: ConversationHandoverStatus.UNASSIGNED,
          },
          {
            field: "status",
            operator: "eq" as const,
            value: ConversationStatus.ACTIVE,
          },
        ]
        : []),
      ...(activeTab === "active"
        ? [
          {
            field: "status",
            operator: "eq" as const,
            value: ConversationStatus.ACTIVE,
          },
        ]
        : []),
    ];
    multiSearch(filters, "replace");

    // Refetch stats when site filter changes to ensure consistency
    if (selectedSite !== undefined) {
      refetchStats();
    }
  }, [selectedSite, debouncedSearchText, activeTab, multiSearch, refetchStats]);

  const { data: sitesData, isLoading: sitesLoading, isError: sitesError } = useList<ISite>({
    resource: "sites",
    pagination: { pageSize: 100 },
    filters: [
      ...(currentUser?.organizationId
        ? [{ field: "organizationId", operator: "eq" as const, value: currentUser.organizationId }]
        : []),
    ],
  });

  console.log('ConversationsPage - Current user:', currentUser);
  console.log('ConversationsPage - User organizationId:', currentUser?.organizationId);
  console.log('ConversationsPage - Sites data:', sitesData);
  console.log('ConversationsPage - Sites loading:', sitesLoading);
  console.log('ConversationsPage - Sites error:', sitesError);
  console.log('ConversationsPage - Sites count:', sitesData?.data?.length || 0);

  const totalConversations = tableQueryResult?.data?.total || 0;
  const allConversationsForStats = allConversationsStatsData?.data ?? [];
  const sites = sitesData?.data ?? [];
  const isLoading = tableQueryResult?.isLoading;

  const stats = useMemo(() => {
    // If we have stats data from the API, use it
    if (statsData?.data) {
      const apiStats = statsData.data;
      return {
        total: apiStats.totalConversations || 0,
        active: apiStats.active || 0,
        closedByAgent: apiStats.closed || 0, // API returns total closed, map to closedByAgent
        closedByVisitor: 0, // Not available in API stats
        archived: 0, // Not available in API stats
        botHandled: apiStats.botHandled || 0,
        agentAssigned: apiStats.agentAssigned || 0,
        unassigned: apiStats.unassigned || 0,
        onlineAgents: onlineUsers.length,
      };
    }

    // Fallback to calculating from all conversations data
    const total = totalConversations;
    const active = allConversationsForStats?.filter(
      c => c.status === ConversationStatus.ACTIVE
    ).length;
    const closedByAgent = allConversationsForStats?.filter(
      c => c.status === ConversationStatus.CLOSEDBYAGENT
    ).length;
    const closedByVisitor = allConversationsForStats?.filter(
      c => c.status === ConversationStatus.CLOSEDBYVISITOR
    ).length;
    const archived = allConversationsForStats?.filter(
      c => c.status === ConversationStatus.ARCHIVED
    ).length;

    const botHandled = allConversationsForStats?.filter(
      c => c.handoverStatus === ConversationHandoverStatus.BOT
    ).length;
    const agentAssigned = allConversationsForStats.filter(
      c => c.handoverStatus === ConversationHandoverStatus.ASSIGNED || c.handoverStatus === ConversationHandoverStatus.AGENT
    ).length;
    const unassigned = allConversationsForStats.filter(
      c =>
        c.handoverStatus === ConversationHandoverStatus.UNASSIGNED &&
        c.status === ConversationStatus.ACTIVE
    ).length;

    return {
      total,
      active,
      closedByAgent,
      closedByVisitor,
      archived,
      botHandled,
      agentAssigned,
      unassigned,
      onlineAgents: onlineUsers.length,
    };
  }, [statsData, allConversationsForStats, totalConversations, onlineUsers]);

  const handleSearchChange = (value: string) => setSearchText(value);
  const handleSiteChange = (siteId: string | undefined) =>
    setSelectedSite(siteId);
  const handleTabChange = (tab: string) => setActiveTab(tab);
  const handleSortChange = (sort: string) => {
    setCurrentSort(sort);
    // Update sorters based on sort selection
    let newSorters;
    switch (sort) {
      case "oldest":
        newSorters = [{ field: "startedAt", order: "asc" as const }];
        break;
      case "active":
        newSorters = [{ field: "lastMessageAt", order: "desc" as const }];
        break;
      case "newest":
      default:
        newSorters = [{ field: "startedAt", order: "desc" as const }];
        break;
    }

    setSorters(newSorters);
  };

  const handleViewConversation = (conversation: IConversation) => {
    setSelectedConversation(conversation);
    setViewDrawerOpen(true);
  };
  const handleViewChat = (conversation: IConversation) => {
    router.push(`/conversations/${conversation.id}`);
  };

  // useConversationTableSocket({
  //   currentUser,
  //   onNewConversation: conversation => {
  //     console.log("New conversation received from socket:", conversation);

  //     tableQueryResult?.refetch?.();
  //     refetchStats?.();
  //   },
  // });

  // Throttle socket refetch to prevent spam
  const lastRefetchRef = useRef(0);

  // =========  soncket callbacks  ========= //
  const handleNewConversation = useCallback(
    (conversation: IConversation) => {
      console.log("🔥 New conversation socket:", conversation);
      const now = Date.now();
      // Only refetch if last refetch was more than 2 seconds ago
      if (now - lastRefetchRef.current > 2000) {
        console.log("🔄 Refetching table and stats data...");
        tableQueryResult?.refetch?.();
        refetchStats?.();
        lastRefetchRef.current = now;
      } else {
        console.log("⏳ Skipping refetch - too soon since last refetch");
      }
    },
    [tableQueryResult, refetchStats]
  );

  const onUserStatusChange = useCallback((onlineUsers: string[]) => {
    setOnlineUsers(onlineUsers);
  }, []);

  const onRefreshUserStatusList = useCallback((onlineUsers: string[]) => {
    setOnlineUsers(onlineUsers);
  }, []);

  const { getOnlineUsers } = useConversationTableSocket({
    currentUser,
    onNewConversation: handleNewConversation,
    onUserStatusChange,
    onRefreshUserStatusList,
  });

  useEffect(() => {
    if (!currentUser?.organizationId) return;
    getOnlineUsers(currentUser.organizationId);

    // setOnlineUsers(onlineUsers);
  }, [currentUser?.organizationId]);

  return (
    <div
      className={`min-h-screen ${mode === "dark" ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
        }`}
    >
      <ConversationsHeader
        onRefresh={() => {
          tableQueryResult?.refetch?.();
          refetchStats?.();
        }}
        isLoading={isLoading}
        totalConversations={totalConversations}
        stats={stats}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {viewMode === "dashboard" && <StatsCards stats={stats} />}

      <ConversationsFilters
        searchText={searchText}
        selectedSite={selectedSite}
        sites={sites}
        onSearchChange={handleSearchChange}
        onSiteChange={handleSiteChange}
        onSortChange={handleSortChange}
        currentSort={currentSort}
      />

      <ConversationsTable
        tableProps={tableProps}
        isLoading={isLoading}
        onViewConversation={handleViewConversation}
        onViewChat={handleViewChat}
        setCurrent={setCurrent}
      />

      <ConversationDetailsDrawer
        open={viewDrawerOpen}
        onViewChat={handleViewChat}
        onClose={() => setViewDrawerOpen(false)}
        conversation={selectedConversation}
      />
    </div>
  );
}
