"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import { PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import { useContext } from "react";

interface ProductCardHeaderProps {
  onRefresh: () => void;
  isLoading: boolean;
  onAddProduct: () => void;
  totalProducts?: number;
  stats?: {
    total: number;
    active: number;
    inactive: number;
  };
}

export function ProductCardHeader({
  onRefresh,
  isLoading,
  onAddProduct,
  totalProducts,
  stats
}: ProductCardHeaderProps) {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === 'dark';

  return (
    <div className={`px-4 md:px-6 pt-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 sm:gap-0">
        <div>
          <h1 className={`text-2xl font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Product Cards
          </h1>
          <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Manage your product catalog and pricing
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 border rounded-lg transition-colors disabled:opacity-50 text-sm cursor-pointer ${isDark
              ? 'bg-gray-800 border-gray-700 text-white hover:bg-gray-700'
              : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
          >
            <ReloadOutlined className={isLoading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            onClick={onAddProduct}
            className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 bg-blue-600 !text-white rounded-lg hover:bg-blue-700 transition-colors text-sm cursor-pointer"
          >
            <PlusOutlined />
            <span className="hidden sm:inline">Add Product</span>
          </button>
        </div>
      </div>
    </div>
  );
}
