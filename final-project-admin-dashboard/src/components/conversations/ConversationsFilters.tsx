"use client";
import { ColorModeContext } from "@/contexts/color-mode";
import {
  DownOutlined,
  FilterOutlined,
  SearchOutlined,
  SortAscendingOutlined,
} from "@ant-design/icons";
import { useContext, useEffect, useRef, useState } from "react";
import { ConversationsFiltersProps } from "../../types";

type Props = Pick<
  ConversationsFiltersProps,
  "searchText" | "selectedSite" | "sites" | "onSearchChange" | "onSiteChange"
> & {
  onSortChange?: (sortBy: string) => void;
  currentSort?: string;
};

export function ConversationsFilters({
  searchText,
  selectedSite,
  sites,
  onSearchChange,
  onSiteChange,
  onSortChange,
  currentSort = "newest",
}: Props) {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";

  // Debug: log sites data
  console.log("ConversationsFilters - Sites data:", sites);
  console.log("ConversationsFilters - Sites count:", sites?.length || 0);

  const [showSiteDropdown, setShowSiteDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const siteDropdownRef = useRef<HTMLDivElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        siteDropdownRef.current &&
        !siteDropdownRef.current.contains(event.target as Node)
      ) {
        setShowSiteDropdown(false);
      }
      if (
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(event.target as Node)
      ) {
        setShowSortDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      className="px-4 md:px-6 pb-6 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      style={{ position: "relative" }}
    >
      {/* Search */}
      <div className="w-full sm:flex-1 sm:max-w-md">
        <div className="relative">
          <SearchOutlined
            className={`absolute left-3 top-1/2 transform -translate-y-1/2 z-10 ${
              isDark ? "text-gray-400" : "text-gray-500"
            }`}
          />
          <input
            type="text"
            placeholder="Search chats..."
            value={searchText}
            onChange={e => onSearchChange(e.target.value)}
            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              isDark
                ? "bg-gray-800 border-gray-700 text-white placeholder-gray-400"
                : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
            }`}
          />
        </div>
      </div>

      {/* Filter buttons */}
      <div className="flex flex-wrap gap-2 sm:gap-3 w-full sm:w-auto">
        {/* Site Filter Dropdown */}
        <div
          className="relative"
          ref={siteDropdownRef}
          style={{ position: "relative" }}
        >
          <button
            onClick={() => {
              console.log(
                "Site dropdown clicked, current state:",
                showSiteDropdown
              );
              setShowSiteDropdown(!showSiteDropdown);
            }}
            className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 border rounded-lg transition-colors text-sm whitespace-nowrap cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              isDark
                ? "bg-gray-800 border-gray-700 text-white hover:bg-gray-700"
                : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <FilterOutlined />
            <span className="hidden sm:inline">
              {selectedSite
                ? sites.find(s => s.id === selectedSite)?.name ||
                  "Filter by Site"
                : "Filter by Site"}
            </span>
            <span className="sm:hidden">
              {selectedSite ? "Site" : "Filter"}
            </span>
            <DownOutlined
              className={`transition-transform ${
                showSiteDropdown ? "rotate-180" : ""
              }`}
            />
          </button>

          {showSiteDropdown && (
            <div
              className={`absolute top-full left-0 mt-1 w-64 border rounded-lg shadow-xl z-[9999] ${
                isDark
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-gray-300"
              }`}
              style={{
                position: "absolute",
                zIndex: 9999,
                boxShadow: isDark
                  ? "0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.2)"
                  : "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
              }}
            >
              <div className="p-2">
                <button
                  onClick={() => {
                    onSiteChange(undefined);
                    setShowSiteDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded transition-colors cursor-pointer ${
                    isDark
                      ? "hover:bg-gray-700 text-white"
                      : "hover:bg-gray-100 text-gray-900"
                  } ${
                    !selectedSite
                      ? isDark
                        ? "bg-blue-900 text-blue-300"
                        : "bg-blue-50 text-blue-600"
                      : ""
                  }`}
                >
                  All Sites
                </button>
                {sites && sites.length > 0 ? (
                  sites.map(site => (
                    <button
                      key={site.id}
                      onClick={() => {
                        onSiteChange(site.id);
                        setShowSiteDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded transition-colors cursor-pointer ${
                        isDark
                          ? "hover:bg-gray-700 text-white"
                          : "hover:bg-gray-100 text-gray-900"
                      } ${
                        selectedSite === site.id
                          ? isDark
                            ? "bg-blue-900 text-blue-300"
                            : "bg-blue-50 text-blue-600"
                          : ""
                      }`}
                    >
                      {site.name}
                    </button>
                  ))
                ) : (
                  <div
                    className={`px-3 py-2 text-sm ${
                      isDark ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    {sites === undefined
                      ? "Loading sites..."
                      : "No sites found for your organization"}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sort Dropdown */}
        <div
          className="relative"
          ref={sortDropdownRef}
          style={{ position: "relative" }}
        >
          <button
            onClick={() => {
              console.log(
                "Sort dropdown clicked, current state:",
                showSortDropdown
              );
              setShowSortDropdown(!showSortDropdown);
            }}
            className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 border rounded-lg transition-colors text-sm whitespace-nowrap cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              isDark
                ? "bg-gray-800 border-gray-700 text-white hover:bg-gray-700"
                : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <SortAscendingOutlined />
            <span className="hidden sm:inline">
              Sort:{" "}
              {currentSort === "newest"
                ? "Newest"
                : currentSort === "oldest"
                ? "Oldest"
                : "Most Active"}
            </span>
            <span className="sm:hidden">Sort</span>
            <DownOutlined
              className={`transition-transform ${
                showSortDropdown ? "rotate-180" : ""
              }`}
            />
          </button>

          {showSortDropdown && (
            <div
              className={`absolute top-full right-0 mt-1 w-48 border rounded-lg shadow-xl z-[9999] ${
                isDark
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-gray-300"
              }`}
              style={{
                position: "absolute",
                zIndex: 9999,
                boxShadow: isDark
                  ? "0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.2)"
                  : "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
              }}
            >
              <div className="p-2">
                <button
                  onClick={() => {
                    onSortChange?.("newest");
                    setShowSortDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded transition-colors cursor-pointer ${
                    isDark
                      ? "hover:bg-gray-700 text-white"
                      : "hover:bg-gray-100 text-gray-900"
                  } ${
                    currentSort === "newest"
                      ? isDark
                        ? "bg-blue-900 text-blue-300"
                        : "bg-blue-50 text-blue-600"
                      : ""
                  }`}
                >
                  Newest First
                </button>
                <button
                  onClick={() => {
                    onSortChange?.("oldest");
                    setShowSortDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded transition-colors cursor-pointer ${
                    isDark
                      ? "hover:bg-gray-700 text-white"
                      : "hover:bg-gray-100 text-gray-900"
                  } ${
                    currentSort === "oldest"
                      ? isDark
                        ? "bg-blue-900 text-blue-300"
                        : "bg-blue-50 text-blue-600"
                      : ""
                  }`}
                >
                  Oldest First
                </button>
                <button
                  onClick={() => {
                    onSortChange?.("active");
                    setShowSortDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded transition-colors cursor-pointer ${
                    isDark
                      ? "hover:bg-gray-700 text-white"
                      : "hover:bg-gray-100 text-gray-900"
                  } ${
                    currentSort === "active"
                      ? isDark
                        ? "bg-blue-900 text-blue-300"
                        : "bg-blue-50 text-blue-600"
                      : ""
                  }`}
                >
                  Most Active
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
