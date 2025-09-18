"use client";

import { useDebounceSearch } from "@/hooks/debounce/use-debounce-refine";
import { useDebounceValue } from "@/hooks/debounce/use-debounce-value";
import { useDocumentEvents } from "@/hooks/socket/use-document-events";
import { useList } from "@refinedev/core";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IDocument, ISite } from "../../types";
import { DocumentDetailsDrawer } from "./DocumentDetailsDrawer";
import { DocumentsFilters } from "./DocumentsFilters";
import { DocumentsHeader } from "./DocumentsHeader";
import { DocumentsStats } from "./DocumentsStats";
import { DocumentsTable } from "./DocumentsTable";
import { DocumentUploadModal } from "./DocumentUploadModal";


export function DocumentsPage() {

  const [selectedSite, setSelectedSite] = useState<string | undefined>();
  const [searchText, setSearchText] = useState<string>("");

  const debouncedSearchText = useDebounceValue(searchText, 300);

  const [viewDrawerOpen, setViewDrawerOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<IDocument | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const { multiSearch, tableQueryResult, tableProps } = useDebounceSearch<IDocument>({
    resource: "documents",
    delay: 300,
    syncWithLocation: false,
    pagination: {
      pageSize: 20,
    },
    sorters: {
      initial: [{ field: "uploadedAt", order: "desc" }]
    },
  });

  useEffect(() => {
    const filters = [
      ...(selectedSite ? [
        {
          field: "siteId",
          operator: "eq" as const,
          value: selectedSite
        }
      ] : []),
      ...(debouncedSearchText ? [
        {
          field: "title",
          operator: "contains" as const,
          value: debouncedSearchText
        }
      ] : [])
    ];

    multiSearch(filters, "replace");
  }, [selectedSite, debouncedSearchText, multiSearch]);

  const { data: sitesData } = useList<ISite>({
    resource: "sites",
    pagination: { pageSize: 100 }
  });

  const { data: allDocumentsData, refetch: refetchAllDocuments } = useList<IDocument>({
    resource: "documents",
    pagination: { pageSize: 10000 }
  });

  const documents = allDocumentsData?.data || [];
  const sites = sitesData?.data || [];
  const isLoading = tableQueryResult?.isLoading;

  const handleSearchChange = (value: string) => {
    setSearchText(value);
  };

  const refreshTimeoutRef = useRef<NodeJS.Timeout>();

  const refreshData = useCallback(() => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }

    refreshTimeoutRef.current = setTimeout(() => {
      console.log('🔄 Refreshing document data...');
      tableQueryResult?.refetch();
      refetchAllDocuments();
    }, 300); // 300ms debounce
  }, [tableQueryResult, refetchAllDocuments]);

  useEffect(() => {
    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, []);

  useDocumentEvents({
    onDocumentUpdate: () => {
      console.log('📄 Document updated, refreshing data...');
      refreshData();
    },

    onDocumentUploadPending: (data) => {
      console.log('📤 Document upload pending:', data.filename);
      refreshData();
    },

    onDocumentUploadProcessing: (data) => {
      console.log('⚙️ Document upload processing:', data.filename);
      refreshData();
    },

    onDocumentUploadReady: (data) => {
      console.log('✅ Document upload ready:', data.filename);
      refreshData();
    },

    onDocumentUploadFailed: (data) => {
      console.log('❌ Document upload failed:', data.filename);
      refreshData();
    },

    onDocumentEmbeddingPending: (data) => {
      console.log('📤 Document embedding pending:', data.filename);
      refreshData();
    },

    onDocumentEmbeddingProcessing: (data) => {
      console.log('⚙️ Document embedding processing:', data.filename);
      refreshData();
    },

    onDocumentEmbeddingCompleted: (data) => {
      console.log('✅ Document embedding completed:', data.filename);
      refreshData();
    },

    onDocumentEmbeddingFailed: (data) => {
      console.log('❌ Document embedding failed:', data.filename);
      refreshData();
    }
  });



  const stats = useMemo(() => {
    const allDocumentsForStats = allDocumentsData?.data || [];
    const total = allDocumentsForStats.length;

    const filteredDocuments = selectedSite
      ? allDocumentsForStats.filter((d: IDocument) => d.site?.id === selectedSite)
      : allDocumentsForStats;

    const ready = filteredDocuments.filter((d: IDocument) => {
      return d.status === "READY" && d.embeddingStatus === "COMPLETED";
    }).length;

    const processing = filteredDocuments.filter((d: IDocument) => {
      return d.status === "PROCESSING" ||
        d.embeddingStatus === "PROCESSING" ||
        (d.status === "READY" && d.embeddingStatus === "PENDING");
    }).length;

    const failed = filteredDocuments.filter((d: IDocument) => {
      return d.status === "FAILED" || d.embeddingStatus === "FAILED";
    }).length;

    const pending = filteredDocuments.filter((d: IDocument) => {
      return d.status === "PENDING" && d.embeddingStatus === "PENDING";
    }).length;

    console.log('📊 Real-time stats calculation:', {
      selectedSite,
      totalDocuments: total,
      filteredDocuments: filteredDocuments.length,
      ready: `${ready} (READY + COMPLETED)`,
      processing: `${processing} (PROCESSING or READY+PENDING)`,
      failed: `${failed} (Any FAILED)`,
      pending: `${pending} (Both PENDING)`,
      documentsBreakdown: filteredDocuments.map(d => ({
        id: d.id,
        title: d.title,
        status: d.status,
        embeddingStatus: d.embeddingStatus
      }))
    });

    return {
      total: selectedSite ? filteredDocuments.length : total,
      ready,
      processing,
      failed,
      pending
    };
  }, [allDocumentsData?.data, selectedSite]);

  const handleViewDocument = (document: IDocument) => {
    setSelectedDocument(document);
    setViewDrawerOpen(true);
  };

  const handleSiteChange = (siteId: string | undefined) => {
    setSelectedSite(siteId);
  };

  return (
    <div style={{ padding: '24px' }}>
      <DocumentsHeader
        onRefresh={refreshData}
        onUpload={() => setUploadModalOpen(true)}
        isLoading={isLoading}
      />

      <DocumentsStats stats={stats} />

      <DocumentsFilters
        searchText={searchText}
        onSearchChange={handleSearchChange}
        selectedSite={selectedSite}
        onSiteChange={handleSiteChange}
        sites={sites}
      />

      <DocumentsTable
        tableProps={tableProps}
        sites={sites}
        isLoading={isLoading}
        onViewDocument={handleViewDocument}
      />

      <DocumentDetailsDrawer
        open={viewDrawerOpen}
        onClose={() => setViewDrawerOpen(false)}
        document={selectedDocument}
      />

      <DocumentUploadModal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        selectedSite={undefined}
        onUploadSuccess={refreshData}
      />
    </div>
  );
}
