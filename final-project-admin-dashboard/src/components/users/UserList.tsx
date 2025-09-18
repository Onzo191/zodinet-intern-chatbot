"use client";

import { useDebounceSearch } from "@/hooks/debounce/use-debounce-refine";
import { useDebounceValue } from "@/hooks/debounce/use-debounce-value";
import { useList, useOne } from "@refinedev/core";
import { useEffect, useMemo, useState } from "react";
import { IUser, UserRole } from "../../types";
import { UserDrawers } from "./UserDrawers";
import { UserFilters } from "./UserFilters";
import { UserListHeader } from "./UserListHeader";
import { UserStatistics } from "./UserStatistics";
import { UserTable } from "./UserTable";

export function UserList() {
  const [viewDrawerOpen, setViewDrawerOpen] = useState(false);
  const [editDrawerOpen, setEditDrawerOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [createDrawerOpen, setCreateDrawerOpen] = useState(false);
  const [searchText, setSearchText] = useState<string>("");

  const debouncedSearchText = useDebounceValue(searchText, 300);

  const {
    multiSearch,
    tableQueryResult,
    tableProps
  } = useDebounceSearch<IUser>({
    resource: "users",
    delay: 300,
    pagination: {
      pageSize: 10,
    },
    sorters: {
      initial: [{ field: "createdAt", order: "desc" }],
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
            field: "email",
            operator: "contains" as const,
            value: debouncedSearchText,
          },
        ]
        : []),
    ];
    multiSearch(filters, "replace");
  }, [debouncedSearchText, multiSearch]);

  const handleSearchChange = (value: string) => {
    setSearchText(value);
  };

  const { data: statsData } = useOne({
    resource: "users",
    id: "stats",
  });

  const { data: allUsersData } = useList<IUser>({
    resource: "users",
    pagination: { mode: "off" },
  });

  const allUsers: IUser[] = allUsersData?.data || [];

  const stats = useMemo(() => {
    // If we have stats data from the API, use it
    if (statsData?.data) {
      const apiStats = statsData.data;
      return {
        total: apiStats.totalUsers || 0,
        superAdmins: apiStats.superAdmin || 0,
        admins: apiStats.admin || 0,
        agents: apiStats.agent || 0,
        customers: apiStats.customer || 0,
        onBreak: allUsers.filter((u: IUser) => u.isOnBreak === true).length, // Still calculate from all users
        with2FA: allUsers.filter((u: IUser) => u.twoFactorEnabled === true).length, // Still calculate from all users
      };
    }

    const total = allUsers.length;
    const superAdmins = allUsers.filter(
      (u: IUser) => u.role === UserRole.SUPER_ADMIN
    ).length;
    const admins = allUsers.filter(
      (u: IUser) => u.role === UserRole.ADMIN
    ).length;
    const agents = allUsers.filter(
      (u: IUser) => u.role === UserRole.AGENT
    ).length;
    const customers = allUsers.filter(
      (u: IUser) => u.role === UserRole.CUSTOMER
    ).length;
    const onBreak = allUsers.filter((u: IUser) => u.isOnBreak === true).length;
    const with2FA = allUsers.filter(
      (u: IUser) => u.twoFactorEnabled === true
    ).length;

    return {
      total,
      superAdmins,
      admins,
      agents,
      customers,
      onBreak,
      with2FA,
    };
  }, [statsData, allUsers]);

  const handleEdit = (userId: string) => {
    setSelectedUserId(userId);
    setEditDrawerOpen(true);
  };

  const handleView = (userId: string) => {
    setSelectedUserId(userId);
    setViewDrawerOpen(true);
  };

  return (
    <div style={{ padding: "24px" }}>
      {/* Header */}
      <UserListHeader
        onRefresh={() => tableQueryResult?.refetch()}
        isLoading={tableQueryResult?.isLoading}
        onAddUser={() => setCreateDrawerOpen(true)}
      />

      {/* Statistics */}
      <UserStatistics stats={stats} />

      {/* Filters */}
      <UserFilters searchText={searchText} onSearchChange={handleSearchChange} />

      {/* Users Table */}
      <UserTable
        tableProps={tableProps}
        isLoading={tableQueryResult?.isLoading}
        onEditUser={handleEdit}
        onViewUser={handleView}
        searchText={searchText}
      />

      {/* Drawers */}
      <UserDrawers
        selectedUserId={selectedUserId}
        viewDrawerOpen={viewDrawerOpen}
        editDrawerOpen={editDrawerOpen}
        createDrawerOpen={createDrawerOpen}
        onViewDrawerClose={() => setViewDrawerOpen(false)}
        onEditDrawerClose={() => setEditDrawerOpen(false)}
        onCreateDrawerClose={() => setCreateDrawerOpen(false)}
        onEditUser={setSelectedUserId}
      />
    </div>
  );
}
