"use client";

import { useDebounceSearch } from "@/hooks/debounce/use-debounce-refine";
import { useDebounceValue } from "@/hooks/debounce/use-debounce-value";
import { useList } from "@refinedev/core";
import { useEffect, useMemo, useState } from "react";
import { IOrganization } from "../../types";
import { OrganizationDrawers } from "./OrganizationDrawers";
import { OrganizationFilters } from "./OrganizationFilters";
import { OrganizationListHeader } from "./OrganizationListHeader";
import { OrganizationStatistics } from "./OrganizationStatistics";
import { OrganizationTable } from "./OrganizationTable";

export function OrganizationList() {
    // State declarations
    const [viewDrawerOpen, setViewDrawerOpen] = useState(false);
    const [editDrawerOpen, setEditDrawerOpen] = useState(false);
    const [createDrawerOpen, setCreateDrawerOpen] = useState(false);
    const [selectedOrgId, setSelectedOrgId] = useState<string>("");
    const [searchText, setSearchText] = useState<string>("");

    // Debounce search input
    const debouncedSearchText = useDebounceValue(searchText, 300);

    const {
        multiSearch,
        tableQueryResult,
        tableProps
    } = useDebounceSearch<IOrganization>({
        resource: "organizations",
        delay: 300,
        pagination: {
            pageSize: 10,
        },
        sorters: {
            initial: [{ field: "createdAt", order: "desc" }]
        },
        syncWithLocation: false,
    });

    // Apply filters when search changes
    useEffect(() => {
        const filters = [
            ...(debouncedSearchText
                ? [
                    {
                        field: "name",
                        operator: "contains" as const,
                        value: debouncedSearchText,
                    },
                    {
                        field: "slug",
                        operator: "contains" as const,
                        value: debouncedSearchText,
                    },
                ]
                : []),
        ];
        // Use 'replace' to clear old params from URL
        multiSearch(filters, "replace");
    }, [debouncedSearchText, multiSearch]);

    // Handle search input change
    const handleSearchChange = (value: string) => {
        setSearchText(value);
    };

    const totalOrganizations = tableQueryResult?.data?.total || 0;

    const { data: allOrgsData } = useList<IOrganization>({
        resource: "organizations",
        pagination: { mode: "off" },
    });
    const allOrganizations: IOrganization[] = allOrgsData?.data || [];

    const stats = useMemo(() => {
        const total = totalOrganizations;
        const withSites = allOrganizations.filter((org: IOrganization) => org.sites && org.sites.length > 0).length;
        const withUsers = allOrganizations.filter((org: IOrganization) => org.users && org.users.length > 0).length;
        const totalSites = allOrganizations.reduce((sum, org) => sum + (org.sites?.length || 0), 0);

        return {
            total,
            withSites,
            withUsers,
            totalSites
        };
    }, [allOrganizations, totalOrganizations]);

    const handleEdit = (orgId: string) => {
        setSelectedOrgId(orgId);
        setEditDrawerOpen(true);
    };

    const handleView = (orgId: string) => {
        setSelectedOrgId(orgId);
        setViewDrawerOpen(true);
    };



    return (
        <div style={{ padding: '24px' }}>
            {/* Header */}
            <OrganizationListHeader
                onRefresh={() => tableQueryResult?.refetch()}
                isLoading={tableQueryResult?.isLoading}
                onAddOrganization={() => setCreateDrawerOpen(true)}
            />

            {/* Statistics */}
            <OrganizationStatistics stats={stats} />

            {/* Filters */}
            <OrganizationFilters
                searchText={searchText}
                onSearchChange={handleSearchChange}
            />

            {/* Organizations Table */}
            <OrganizationTable
                tableProps={tableProps}
                isLoading={tableQueryResult?.isLoading}
                onEdit={handleEdit}
                onView={handleView}
            />

            {/* Drawers */}
            <OrganizationDrawers
                selectedOrgId={selectedOrgId}
                viewDrawerOpen={viewDrawerOpen}
                editDrawerOpen={editDrawerOpen}
                createDrawerOpen={createDrawerOpen}
                onViewDrawerClose={() => setViewDrawerOpen(false)}
                onEditDrawerClose={() => setEditDrawerOpen(false)}
                onCreateDrawerClose={() => setCreateDrawerOpen(false)}
                onEditOrganization={setSelectedOrgId}
            />
        </div>
    );
}
