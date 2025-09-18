"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import { useDebounceValue } from "@/hooks/debounce";
import { DownOutlined, FilterOutlined, SortAscendingOutlined } from "@ant-design/icons";
import { Card, Input, Typography } from "antd";
import { useContext, useEffect, useRef, useState } from "react";

const { Text } = Typography;
const { Search } = Input;

interface ProductCardFiltersProps {
  searchText: string;
  onSearchChange: (value: string) => void;
  onStatusFilter?: (status: 'all' | 'active' | 'inactive') => void;
  currentStatus?: string;
  onSortChange?: (sortBy: string) => void;
  currentSort?: string;
}

export function ProductCardFilters({
  searchText,
  onSearchChange,
  onStatusFilter,
  currentStatus = 'all',
  onSortChange,
  currentSort = 'newest'
}: ProductCardFiltersProps) {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === 'dark';

  const [localSearchText, setLocalSearchText] = useState(searchText);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const statusDropdownRef = useRef<HTMLDivElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null);

  // Debounce the search text
  const debouncedSearchText = useDebounceValue(localSearchText, 300);

  // Update parent when debounced value changes
  useEffect(() => {
    onSearchChange(debouncedSearchText);
  }, [debouncedSearchText, onSearchChange]);

  // Sync local search text with props
  useEffect(() => {
    setLocalSearchText(searchText);
  }, [searchText]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target as Node)) {
        setShowStatusDropdown(false);
      }
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setShowSortDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const statusOptions = [
    { key: 'all', label: 'All Products' },
    { key: 'active', label: 'Active Only' },
    { key: 'inactive', label: 'Inactive Only' },
  ];

  const sortOptions = [
    { key: 'newest', label: 'Newest First' },
    { key: 'oldest', label: 'Oldest First' },
    { key: 'name-asc', label: 'Name A-Z' },
    { key: 'name-desc', label: 'Name Z-A' },
    { key: 'price-asc', label: 'Price Low-High' },
    { key: 'price-desc', label: 'Price High-Low' },
  ];

  return (
    <Card style={{ marginBottom: "24px" }}>
      <div style={{ width: "100%" }}>
        <div style={{ display: "flex", gap: "24px", alignItems: "flex-start", flexWrap: "wrap" }}>
          {/* Search Section */}
          <div style={{ flex: 1, minWidth: "300px" }}>
            <Text strong>Search Products:</Text>
            <Search
              placeholder="Search by name or description..."
              allowClear
              value={localSearchText}
              onChange={(e) => setLocalSearchText(e.target.value)}
              onSearch={(value) => setLocalSearchText(value)}
              style={{ marginTop: "8px", width: "100%" }}
              size="large"
            />
          </div>

          {/* Filters Section */}
          {(onStatusFilter || onSortChange) && (
            <div style={{ flex: "0 0 auto", minWidth: "200px" }}>
              <Text strong style={{ marginBottom: "8px", display: "block" }}>Filters:</Text>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>

                {/* Status Filter Dropdown */}
                {onStatusFilter && (
                  <div style={{ position: "relative" }} ref={statusDropdownRef}>
                    <button
                      onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "8px 16px",
                        border: "1px solid #d9d9d9",
                        borderRadius: "6px",
                        background: isDark ? "#1f1f1f" : "#ffffff",
                        color: isDark ? "#ffffff" : "#000000",
                        cursor: "pointer",
                        fontSize: "14px",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = "#4096ff";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "#d9d9d9";
                      }}
                    >
                      <FilterOutlined />
                      <span>
                        {currentStatus !== 'all' ? statusOptions.find(s => s.key === currentStatus)?.label : 'Filter by Status'}
                      </span>
                      <DownOutlined style={{ transform: showStatusDropdown ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                    </button>

                    {showStatusDropdown && (
                      <div style={{
                        position: "absolute",
                        top: "100%",
                        left: "0",
                        marginTop: "4px",
                        width: "200px",
                        border: "1px solid #d9d9d9",
                        borderRadius: "6px",
                        background: isDark ? "#1f1f1f" : "#ffffff",
                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                        zIndex: 1000,
                        padding: "8px",
                      }}>
                        {statusOptions.map((option) => (
                          <button
                            key={option.key}
                            onClick={() => {
                              onStatusFilter(option.key as 'all' | 'active' | 'inactive');
                              setShowStatusDropdown(false);
                            }}
                            style={{
                              width: "100%",
                              textAlign: "left",
                              padding: "8px 12px",
                              border: "none",
                              borderRadius: "4px",
                              background: currentStatus === option.key ? "#e6f4ff" : "transparent",
                              color: currentStatus === option.key ? "#1890ff" : (isDark ? "#ffffff" : "#000000"),
                              cursor: "pointer",
                              fontSize: "14px",
                              transition: "background 0.2s",
                            }}
                            onMouseEnter={(e) => {
                              if (currentStatus !== option.key) {
                                e.currentTarget.style.background = isDark ? "#262626" : "#f5f5f5";
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (currentStatus !== option.key) {
                                e.currentTarget.style.background = "transparent";
                              }
                            }}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Sort Dropdown */}
                {onSortChange && (
                  <div style={{ position: "relative" }} ref={sortDropdownRef}>
                    <button
                      onClick={() => setShowSortDropdown(!showSortDropdown)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "8px 16px",
                        border: "1px solid #d9d9d9",
                        borderRadius: "6px",
                        background: isDark ? "#1f1f1f" : "#ffffff",
                        color: isDark ? "#ffffff" : "#000000",
                        cursor: "pointer",
                        fontSize: "14px",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = "#4096ff";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "#d9d9d9";
                      }}
                    >
                      <SortAscendingOutlined />
                      <span>Sort</span>
                      <DownOutlined style={{ transform: showSortDropdown ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                    </button>

                    {showSortDropdown && (
                      <div style={{
                        position: "absolute",
                        top: "100%",
                        right: "0",
                        marginTop: "4px",
                        width: "200px",
                        border: "1px solid #d9d9d9",
                        borderRadius: "6px",
                        background: isDark ? "#1f1f1f" : "#ffffff",
                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                        zIndex: 1000,
                        padding: "8px",
                      }}>
                        {sortOptions.map((option) => (
                          <button
                            key={option.key}
                            onClick={() => {
                              onSortChange(option.key);
                              setShowSortDropdown(false);
                            }}
                            style={{
                              width: "100%",
                              textAlign: "left",
                              padding: "8px 12px",
                              border: "none",
                              borderRadius: "4px",
                              background: currentSort === option.key ? "#e6f4ff" : "transparent",
                              color: currentSort === option.key ? "#1890ff" : (isDark ? "#ffffff" : "#000000"),
                              cursor: "pointer",
                              fontSize: "14px",
                              transition: "background 0.2s",
                            }}
                            onMouseEnter={(e) => {
                              if (currentSort !== option.key) {
                                e.currentTarget.style.background = isDark ? "#262626" : "#f5f5f5";
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (currentSort !== option.key) {
                                e.currentTarget.style.background = "transparent";
                              }
                            }}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
