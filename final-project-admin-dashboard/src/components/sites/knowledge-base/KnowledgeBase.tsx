"use client";

import { useList, useShow } from "@refinedev/core";
import { Typography } from "antd";
import { useMemo, useState } from "react";
import { IDocument, ISite } from "../../../types";
import { DocumentDetailDrawer } from "./DocumentDetailDrawer";
import { KnowledgeBaseFilters } from "./KnowledgeBaseFilters";
import { KnowledgeBaseHeader } from "./KnowledgeBaseHeader";
import { KnowledgeBaseStatistics } from "./KnowledgeBaseStatistics";
import { KnowledgeBaseTable } from "./KnowledgeBaseTable";

const { Title, Text } = Typography;

interface KnowledgeBaseProps {
    siteId: string;
}

export function KnowledgeBase({ siteId }: KnowledgeBaseProps) {
    const [selectedDocument, setSelectedDocument] = useState<IDocument | null>(null);
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [statusFilter, setStatusFilter] = useState<string | undefined>();

    // Fetch site info
    const { query: siteQuery } = useShow<ISite>({
        resource: "sites",
        id: siteId,
    });

    // Fetch documents for this site
    const { data: documentsData, isLoading: documentsLoading } = useList<IDocument>({
        resource: "documents",
        filters: [
            { field: "siteId", operator: "eq" as const, value: siteId },
            ...(statusFilter ? [{ field: "status", operator: "eq" as const, value: statusFilter }] : []),
            ...(searchText ? [{ field: "title", operator: "contains" as const, value: searchText }] : [])
        ],
        sorters: [{ field: "createdAt", order: "desc" }],
        pagination: { pageSize: 50 }
    });

    const site = siteQuery.data?.data;
    const documents = documentsData?.data || [];

    // Calculate statistics
    const stats = useMemo(() => {
        const totalDocuments = documents.length;
        const readyDocuments = documents.filter(d => d.status === 'READY').length;
        const processingDocuments = documents.filter(d => d.status === 'PROCESSING').length;
        const failedDocuments = documents.filter(d => d.status === 'FAILED').length;

        return {
            totalDocuments,
            readyDocuments,
            processingDocuments,
            failedDocuments
        };
    }, [documents]);

    const handleViewDocument = (document: IDocument) => {
        setSelectedDocument(document);
        setDrawerVisible(true);
    };

    const handleCloseDrawer = () => {
        setDrawerVisible(false);
        setSelectedDocument(null);
    };

    return (
        <div style={{ padding: '24px' }}>
            {/* Header */}
            <KnowledgeBaseHeader siteName={site?.name} />

            {/* Statistics */}
            <KnowledgeBaseStatistics
                stats={stats}
            />

            {/* Filters */}
            <KnowledgeBaseFilters
                searchText={searchText}
                statusFilter={statusFilter}
                onSearchChange={setSearchText}
                onStatusChange={setStatusFilter}
            />

            {/* Documents Table */}
            <KnowledgeBaseTable
                documents={documents}
                isLoading={documentsLoading}
                onViewDocument={handleViewDocument}
            />

            {/* Document Detail Drawer */}
            <DocumentDetailDrawer
                document={selectedDocument}
                visible={drawerVisible}
                onClose={handleCloseDrawer}
            />
        </div>
    );
}
