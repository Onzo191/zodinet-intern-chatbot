// Component props interfaces
import { TableProps } from "antd";
import { Session } from "next-auth";
import {
  IConversation,
  IDocument,
  IKnowledgeBaseChunk,
  IOrganization,
  ISite,
} from "./entities";
import { ConversationHandoverStatus, ConversationStatus } from "./enums";

// Document Components
export interface DocumentUploadModalProps {
  open: boolean;
  onClose: () => void;
  selectedSite?: string;
  onUploadSuccess: () => void;
}

export interface DocumentStats {
  total: number;
  ready: number;
  processing: number;
  failed: number;
  pending: number;
}

export interface DocumentsStatsProps {
  stats: DocumentStats;
}

export interface DocumentsFiltersProps {
  searchText: string;
  onSearchChange: (value: string) => void;
  selectedSite: string | undefined;
  onSiteChange: (value: string | undefined) => void;
  sites: ISite[];
}
// Analytics Components
export interface DailyConversationMetric {
  date: string; // ISO string
  conversationCount: number;
  messageCount: number;
  avgDuration: number;
  handoffCount: number;
  handoffRate: number;
  aiResolvedCount: number;
  aiResolvedRate: number;
  totalTokenUsage?: number;
  feedbacks: {
    rating: number;
    prefer: "AGENT" | "BOT" | "OVERALL";
    feedback: string;
  }[];
}

export interface SummaryStats {
  totalConversations?: number;
  avgDuration?: number;
  aiResolvedRate?: number;
  handoffRate?: number;
  conversationGrowth: number;
  totalTokenUsage?: number;
  avgTokenPerMessage?: number;
  avgTokensPerConversation?: number;
}

export interface AnalyticsSummaryProps {
  stats: SummaryStats | null;
}

export interface AnalyticsChartsProps {
  chartData: DailyConversationMetric[];
  summaryStats: SummaryStats | null;
  isLoading: boolean;
}

export interface AnalyticsFiltersProps {
  sites: ISite[];
  selectedSite: string | undefined;
  onSiteChange: (siteId: string | undefined) => void;
  onDateRangeChange: (dateRange: string | undefined) => void;
}

export interface DashboardAnalyticsFiltersProps {
  sites: ISite[];
  selectedSite: string | undefined;
  onSiteChange: (siteId: string | undefined) => void;

  // Period type
  period: "daily" | "weekly" | "monthly";
  onPeriodChange: (period: "daily" | "weekly" | "monthly") => void;
}

// Site Components
export interface SiteOverviewProps {
  stats: {
    totalChats: number;
    activeChats: number;
    avgResponse: number;
    containmentRate: number;
    kbDocuments: number;
  };
  documents: IDocument[];
  conversations: IConversation[];
  siteId?: string;
}

export interface SiteStatisticsProps {
  stats: {
    total: number;
    withKB: number;
    active: number;
    inactive: number;
  };
}

export interface SiteKnowledgeBaseTabProps {
  siteId: string;
  documents: IDocument[];
  chunks: IKnowledgeBaseChunk[];
  onNavigateToKB: () => void;
}

export interface SiteCreateDrawerProps {
  open: boolean;
  onClose: () => void;
}

export interface SiteDetailProps {
  siteId: string;
}

export interface SitePreviewProps {
  siteId?: string;
}

export interface SiteStatusTagProps {
  status: "active" | "inactive";
}

export interface SiteHeaderProps {
  title: string;
  subtitle?: string;
}

export interface SiteCardProps {
  title?: string;
  children: React.ReactNode;
  loading?: boolean;
}

export interface SiteFiltersProps {
  selectedOrganization: string | undefined;
  organizations: IOrganization[];
  onOrganizationChange: (orgId: string | undefined) => void;
  searchText: string;
  onSearchChange: (value: string) => void;
}

// Conversation Components
export interface ConversationStats {
  total: number;
  active: number;
  closedByAgent: number;
  closedByVisitor: number;
  archived: number;
  botHandled: number;
  agentAssigned: number;
  pending: number;
}

export interface ConversationsStatsProps {
  stats: ConversationStats;
}

export interface ConversationsTableProps {
  conversations: IConversation[];
  isLoading: boolean;
  onViewConversation: (conversation: IConversation) => void;
  tableProps?: any; // Table props from useTable hook
}

export interface ConversationsFiltersProps {
  searchText: string;
  selectedStatus: ConversationStatus | undefined;
  selectedHandoverStatus: ConversationHandoverStatus | undefined;
  selectedSite: string | undefined;
  sites: ISite[];
  onSearchChange: (value: string) => void;
  onStatusChange: (status: ConversationStatus | undefined) => void;
  onHandoverStatusChange: (
    status: ConversationHandoverStatus | undefined
  ) => void;
  onSiteChange: (siteId: string | undefined) => void;
  onDateRangeChange: (dateRange: [string, string] | undefined) => void;
  onSortChange?: (sortBy: string) => void;
  currentSort?: string;
}

export interface ConversationDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  conversation: IConversation | null;
}

export interface MessageListProps {
  messages: any[];
  typingUsers: string[];
  messagesEndRef: React.RefObject<HTMLDivElement>;
  session: Session | null;
}

//Chat Components
export interface ChatInputProps {
  inputValue: string;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  onSendMessage: () => void;
  onFileSelect?: (files: File[]) => void;
  onFilePreview?: (file: File) => void;
  clearFiles?: boolean;
}

// User Components
export interface UserTableProps {
  tableProps: any;
  isLoading: boolean;
  onViewUser: (userId: string) => void;
  onEditUser: (userId: string) => void;
  searchText?: string; // Add this for debugging
}

export interface UserDrawersProps {
  selectedUserId: string;
  viewDrawerOpen: boolean;
  editDrawerOpen: boolean;
  createDrawerOpen: boolean;
  onViewDrawerClose: () => void;
  onEditDrawerClose: () => void;
  onCreateDrawerClose: () => void;
  onEditUser: (userId: string) => void;
}

export interface UserCreateDrawerProps {
  open: boolean;
  onClose: () => void;
}

export interface UserEditDrawerProps {
  selectedUserId: string;
  open: boolean;
  onClose: () => void;
  onEditUser: (userId: string) => void;
}

export interface UserViewDrawerProps {
  selectedUserId: string;
  open: boolean;
  onClose: () => void;
}

export interface UserStatisticsProps {
  stats: {
    total: number;
    superAdmins: number;
    admins: number;
    agents: number;
    // employees: number;
    customers: number;
    onBreak: number;
    with2FA: number;
  };
}

export interface UserFiltersProps {
  searchText: string;
  onSearchChange: (value: string) => void;
}

export interface UserListHeaderProps {
  onRefresh: () => void;
  isLoading: boolean;
  onCreateUser: () => void;
}

// Organization Components
export interface OrganizationTableProps {
  tableProps: any;
  isLoading: boolean;
  onViewOrganization: (orgId: string) => void;
  onEditOrganization: (orgId: string) => void;
}

export interface OrganizationDrawersProps {
  selectedOrgId: string;
  viewDrawerOpen: boolean;
  editDrawerOpen: boolean;
  createDrawerOpen: boolean;
  onViewDrawerClose: () => void;
  onEditDrawerClose: () => void;
  onCreateDrawerClose: () => void;
  onEditOrganization: (orgId: string) => void;
}

export interface OrganizationCreateDrawerProps {
  open: boolean;
  onClose: () => void;
}

export interface OrganizationEditDrawerProps {
  selectedOrgId: string;
  open: boolean;
  onClose: () => void;
  onEditOrganization: (orgId: string) => void;
}

export interface OrganizationViewDrawerProps {
  selectedOrgId: string;
  open: boolean;
  onClose: () => void;
}

export interface OrganizationStatisticsProps {
  stats: {
    total: number;
    withSites: number;
    withUsers: number;
    totalSites: number;
  };
}

export interface OrganizationFiltersProps {
  searchText: string;
  onSearchChange: (value: string) => void;
}

export interface OrganizationListHeaderProps {
  onRefresh: () => void;
  isLoading: boolean;
  onCreateOrganization: () => void;
}

// Knowledge Base Components
export interface KnowledgeBaseChunksStats {
  totalChunks: number;
  processedChunks: number;
  pendingChunks: number;
  errorChunks: number;
}

export interface KnowledgeBaseChunksStatsProps {
  stats: KnowledgeBaseChunksStats;
}

export interface KnowledgeBaseChunksTableProps {
  chunks: IKnowledgeBaseChunk[];
  tableProps: TableProps<IKnowledgeBaseChunk>;
  isLoading: boolean;
  onViewChunk: (chunk: IKnowledgeBaseChunk) => void;
}

export interface KnowledgeBaseChunksFiltersProps {
  searchText: string;
  selectedSite: string | undefined;
  sites: ISite[];
  onSearchChange: (value: string) => void;
  onSiteChange: (siteId: string | undefined) => void;
}

export interface KnowledgeBaseChunksHeaderProps {
  onRefresh: () => void;
  isLoading: boolean;
}

export interface ChunkDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  chunk: IKnowledgeBaseChunk | null;
}
