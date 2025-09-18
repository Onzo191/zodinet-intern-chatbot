"use client";

import { useDebounceSearch } from "@/hooks/debounce/use-debounce-refine";
import { useDebounceValue } from "@/hooks/debounce/use-debounce-value";
import { useList } from "@refinedev/core";
import { useEffect, useMemo, useState } from "react";
import { IOrganization, ISite } from "../../../types";
import { SiteCreateDrawer } from "./SiteCreateDrawer";
import { SiteFilters } from "./SiteFilters";
import { SiteListHeader } from "./SiteListHeader";
import { SiteStatistics } from "./SiteStatistics";
import { SiteTable } from "./SiteTable";

export function SiteList() {
    // State declarations
    const [createDrawerOpen, setCreateDrawerOpen] = useState(false);
    const [selectedOrganization, setSelectedOrganization] = useState<string | undefined>();
    const [searchText, setSearchText] = useState<string>("");

    // Debounce search input
    const debouncedSearchText = useDebounceValue(searchText, 300);

    const {
        multiSearch,
        tableQueryResult,
        tableProps
    } = useDebounceSearch<ISite>({
        resource: "sites",
        delay: 300,
        pagination: {
            pageSize: 10,
        },
        sorters: {
            initial: [{ field: "createdAt", order: "desc" }]
        },
        syncWithLocation: false,
    });

    // Apply filters when search or organization changes
    useEffect(() => {
        const filters = [
            ...(selectedOrganization
                ? [{ field: "organizationId", operator: "eq" as const, value: selectedOrganization }]
                : []),
            ...(debouncedSearchText
                ? [
                    {
                        field: "name",
                        operator: "contains" as const,
                        value: debouncedSearchText,
                    }
                ]
                : []),
        ];
        // Use 'replace' to clear old params from URL
        multiSearch(filters, "replace");
    }, [selectedOrganization, debouncedSearchText, multiSearch]);

    const sites: ISite[] = tableQueryResult?.data?.data || [];
    const totalSites = tableQueryResult?.data?.total || 0;

    // Handle search text change
    const handleSearchChange = (value: string) => {
        setSearchText(value);
    };

    // Handle organization filter change
    const handleOrganizationChange = (orgId: string | undefined) => {
        setSelectedOrganization(orgId);
    };

    const { data: allSitesData } = useList<ISite>({
        resource: "sites",
        pagination: { mode: "off" },
    });
    const allSites: ISite[] = allSitesData?.data || [];

    const { data: organizationsData } = useList<IOrganization>({
        resource: "organizations",
        pagination: { pageSize: 100 }
    });
    const organizations: IOrganization[] = organizationsData?.data || [];

    const stats = useMemo(() => {
        const total = totalSites;
        const withKB = allSites.filter((site: ISite) => site.documents && site.documents.length > 0).length;
        const active = allSites.filter((site: ISite) => site.isActive !== false).length;

        return {
            total,
            withKB,
            active,
            inactive: total - active
        };
    }, [allSites, totalSites]);



    return (
        <div style={{ padding: '24px' }}>
            {/* Header */}
            <SiteListHeader
                onRefresh={() => tableQueryResult?.refetch()}
                isLoading={tableQueryResult?.isLoading}
                onAddSite={() => setCreateDrawerOpen(true)}
            />

            {/* Statistics */}
            <SiteStatistics stats={stats} />

            {/* Filters */}
            <SiteFilters
                searchText={searchText}
                onSearchChange={handleSearchChange}
                selectedOrganization={selectedOrganization}
                onOrganizationChange={handleOrganizationChange}
                organizations={organizations}
            />

            {/* Sites Table */}
            <SiteTable
                tableProps={tableProps}
                isLoading={tableQueryResult?.isLoading}
            />

            {/* Create Drawer */}
            <SiteCreateDrawer
                open={createDrawerOpen}
                onClose={() => setCreateDrawerOpen(false)}
            />
        </div>
    );
}
