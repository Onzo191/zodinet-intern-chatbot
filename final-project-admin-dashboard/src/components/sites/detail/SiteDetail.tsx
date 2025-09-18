"use client";

import { LoadingSpinner } from "@/components/common/loading/loading-spinner";
import { useRefineCan } from "@/hooks/use-refine-can";
import { ArrowLeftOutlined, DeleteOutlined } from "@ant-design/icons";
import { useDelete, useList, useShow, useUpdate } from "@refinedev/core";
import { Button, Form, message, Modal, Space, Tabs, Typography } from "antd";
import { TabsProps } from "antd/lib";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import {
  ConversationStatus,
  IConversation,
  IConversationMetrics,
  IDocument,
  IKnowledgeBaseChunk,
  ISite,
} from "../../../types";
import { SiteConfiguration } from "./SiteConfiguration";
import { SiteDetailsTab } from "./SiteDetailsTab";
import { SiteKnowledgeBaseTab } from "./SiteKnowledgeBaseTab";
import { SiteOverview } from "./SiteOverview";
import { SitePreview } from "./SitePreview";

const { Title } = Typography;

interface SiteDetailProps {
  siteId: string;
}

// =========  dynamic import  ========= //
const SiteCrawlerTab = dynamic(() => import("./SiteCrawlerTab"), {
  loading: () => <div>Loading crawler...</div>,
  ssr: false,
});

export function SiteDetail({ siteId }: SiteDetailProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [siteForm] = Form.useForm();
  const [botForm] = Form.useForm();

  // Permission checks
  const { data: canDelete } = useRefineCan({
    resource: "sites",
    action: "delete",
  });
  const { data: canUpdate } = useRefineCan({
    resource: "sites",
    action: "edit",
  });
  const { data: canPreview } = useRefineCan({
    resource: "sites",
    action: "view",
  });
  const { data: canCrawl } = useRefineCan({
    resource: "crawler",
    action: "view",
  });
  const { data: canKB } = useRefineCan({
    resource: "knowledge-base-chunks",
    action: "view",
  });

  // Update and delete mutations
  const { mutate: updateSite, isPending: isUpdating } = useUpdate();
  const { mutate: deleteSite, isPending: isDeleting } = useDelete();

  // Fetch site info
  const { query: siteQuery } = useShow<ISite>({
    resource: "sites",
    id: siteId,
  });

  // Fetch conversations for this site
  const { data: conversationsData } = useList<IConversation>({
    resource: "conversations",
    filters: [{ field: "siteId", operator: "eq" as const, value: siteId }],
    pagination: { pageSize: 100 },
  });

  // Fetch knowledge base chunks
  const { data: documentsData } = useList<IDocument>({
    resource: "documents",
    filters: [{ field: "siteId", operator: "eq" as const, value: siteId }],
    pagination: { pageSize: 100 },
    queryOptions: {
      enabled: !!canKB?.can,
    },
  });

  const { data: chunksData } = useList<IKnowledgeBaseChunk>({
    resource: "knowledge-base-chunks",
    filters: [{ field: "siteId", operator: "eq" as const, value: siteId }],
    pagination: { pageSize: 100 },
    queryOptions: {
      enabled: !!canKB?.can,
    },
  });

  // Fetch recent metrics
  const { data: metricsData } = useList<IConversationMetrics>({
    resource: "conversation-metrics",
    filters: [{ field: "siteId", operator: "eq" as const, value: siteId }],
    sorters: [{ field: "date", order: "desc" }],
    pagination: { pageSize: 30 },
  });

  const site = siteQuery.data?.data;
  const documents = documentsData?.data || [];
  const conversations = conversationsData?.data || [];
  const chunks = chunksData?.data || [];
  const metrics = metricsData?.data || [];

  // Calculate statistics
  const stats = useMemo(() => {
    const totalChats = conversationsData?.total ?? 0;
    const activeChats = conversations.filter(
      c => c.status === ConversationStatus.ACTIVE
    ).length;
    const kbDocuments = documentsData?.total ?? 0;

    const avgResponse =
      metrics.length > 0
        ? metrics.reduce((sum, m) => sum + m.avgDuration, 0) / metrics.length
        : 0;

    const totalConversations = metrics.reduce(
      (sum, m) => sum + m.totalConversations,
      0
    );
    const totalHandoffs = metrics.reduce((sum, m) => sum + m.handoffRate, 0);
    const containmentRate =
      totalConversations > 0
        ? ((totalConversations - totalHandoffs) / totalConversations) * 100
        : 0;

    return {
      totalChats,
      activeChats,
      avgResponse: Math.round(avgResponse),
      containmentRate: Math.round(containmentRate),
      kbDocuments,
    };
  }, [conversations, metrics, documents]);

  const handleDeleteSite = () => {
    deleteSite(
      {
        resource: "sites",
        id: siteId,
      },
      {
        onSuccess: () => {
          message.success("Site deleted successfully!");
          setDeleteModalVisible(false);
          router.push("/sites");
        },
        onError: (error: any) => {
          message.error(error?.message || "Failed to delete site");
          setDeleteModalVisible(false);
        },
      }
    );
  };

  const handleGoBack = () => {
    router.push("/sites");
  };

  const handleSaveSiteConfig = async (values: any) => {
    try {
      await updateSite({
        resource: "sites",
        id: siteId,
        values: {
          name: values.name,
          url: values.url,
          timezone: values.timezone,
          businessHours: values.businessHours,
          contactInfo: values.contactInfo,
          description: values.description,
          chatbotInstructions: values.chatbotInstructions,
        },
      });
      message.success("Site configuration updated successfully!");
    } catch (error) {
      message.error("Failed to update site configuration");
    }
  };


  if (siteQuery.isLoading) {
    return <div style={{ padding: "24px" }}>Loading...</div>;
  }

  if (!site) {
    return <div style={{ padding: "24px" }}>Site not found</div>;
  }

  const tabItems: TabsProps["items"] = [
    {
      key: "overview",
      label: "Overview",
      children: (
        <SiteOverview
          stats={stats}
          documents={documents}
          conversations={conversations}
          siteId={siteId}
        />
      ),
    },
    canUpdate?.can
      ? {
        key: "configuration",
        label: "Configuration",
        children: (
          <SiteConfiguration
            site={site}
            siteForm={siteForm}
            isUpdating={isUpdating}
            onSaveSiteConfig={handleSaveSiteConfig}
          />
        ),
      }
      : null,
    canPreview?.can
      ? {
        key: "preview",
        label: "Preview",
        children: <SitePreview siteId={siteId} />,
      }
      : null,
    canCrawl?.can
      ? {
        key: "crawler",
        label: "Crawler",
        children: (
          <Suspense fallback={<LoadingSpinner text="Loading crawler..." />}>
            <SiteCrawlerTab siteId={siteId} />
          </Suspense>
        ),
      }
      : null,
    canKB?.can
      ? {
        key: "knowledge-base",
        label: "Knowledge Base",
        children: (
          <SiteKnowledgeBaseTab
            siteId={siteId}
            documents={documents}
            chunks={chunks}
            onNavigateToKB={() =>
              router.push(`/sites/${siteId}/knowledge-base`)
            }
          />
        ),
      }
      : null,
    {
      key: "details",
      label: "Details",
      children: <SiteDetailsTab site={site} />,
    },
  ].filter(Boolean) as TabsProps["items"];

  return (
    <div style={{ padding: "24px" }}>
      {/* Header */}
      <div
        style={{
          marginBottom: "24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={handleGoBack}
            style={{ marginRight: "16px" }}
          >
            Back to Sites
          </Button>
          <Title level={2} style={{ margin: 0 }}>
            {site.name}
          </Title>
        </div>
        <Space>
          {canDelete?.can && (
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={() => setDeleteModalVisible(true)}
              title={canDelete?.reason}
            >
              Delete Site
            </Button>
          )}
        </Space>
      </div>

      {/* Tabs */}
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />

      {/* Delete Confirmation Modal */}
      <Modal
        title="Delete Site"
        open={deleteModalVisible}
        onOk={handleDeleteSite}
        onCancel={() => setDeleteModalVisible(false)}
        okText="Delete"
        okType="danger"
        confirmLoading={isDeleting}
      >
        <p>
          Are you sure you want to delete this site? This action cannot be
          undone.
        </p>
      </Modal>
    </div>
  );
}
