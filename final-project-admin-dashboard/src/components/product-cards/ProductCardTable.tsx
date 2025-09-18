"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import {
  DeleteOutlined,
  DollarOutlined,
  EditOutlined,
  EyeOutlined,
  ShoppingOutlined,
} from "@ant-design/icons";
import { Modal, Pagination } from "antd";
import { useContext } from "react";
import { IProductCard } from "../../types";

interface ProductCardTableProps {
  tableProps: any;
  isLoading: boolean;
  onEdit: (id: string) => void;
  onView: (id: string) => void;
  onDelete: (id: string) => void;
  setCurrent: (page: number) => void;
}

export function ProductCardTable({
  tableProps,
  isLoading,
  onEdit,
  onView,
  onDelete,
  setCurrent,
}: ProductCardTableProps) {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === "dark";

  const getStatusBadge = (isActive: boolean) => {
    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${
          isActive ? "bg-green-500 text-black" : "bg-red-500 text-white"
        }`}
      >
        {isActive ? "Active" : "Inactive"}
      </span>
    );
  };

  const formatPrice = (price: number | string, currency: string) => {
    const numPrice =
      typeof price === "string" ? parseFloat(price) || 0 : price || 0;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(numPrice);
  };

  const handleDelete = (product: IProductCard) => {
    Modal.confirm({
      title: "Delete Product Card",
      content: (
        <div>
          <p>Are you sure you want to delete this product card?</p>
          <div className="mt-2 p-3 bg-gray-50 rounded-lg">
            <p className="font-medium">{product.name}</p>
            <p className="text-sm text-gray-600">
              {formatPrice(product.price, product.currency)}
            </p>
          </div>
          <p className="mt-2 text-red-600 text-sm">
            This action cannot be undone.
          </p>
        </div>
      ),
      okText: "Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        onDelete(product.id);
      },
    });
  };

  if (isLoading) {
    return (
      <div className="px-4 md:px-6">
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={`border rounded-xl p-4 animate-pulse ${
                isDark
                  ? "bg-gray-800 border-gray-700"
                  : "bg-gray-100 border-gray-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-lg ${
                    isDark ? "bg-gray-700" : "bg-gray-300"
                  }`}
                ></div>
                <div className="flex-1">
                  <div
                    className={`h-4 rounded w-32 mb-2 ${
                      isDark ? "bg-gray-700" : "bg-gray-300"
                    }`}
                  ></div>
                  <div
                    className={`h-3 rounded w-24 ${
                      isDark ? "bg-gray-700" : "bg-gray-300"
                    }`}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const products = tableProps.dataSource || [];

  return (
    <div className="px-4 md:px-6">
      <div className="space-y-3">
        {products.map((product: IProductCard) => (
          <div
            key={product.id}
            className={`border rounded-xl p-4 transition-colors ${
              isDark
                ? "bg-gray-800 border-gray-700 hover:bg-gray-700"
                : "bg-white border-gray-200 hover:bg-gray-50"
            }`}
          >
            <div className="flex items-center justify-between">
              {/* Left side - Product Info */}
              <div className="flex items-center gap-4 flex-1">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                  <ShoppingOutlined className="text-white text-lg" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3
                      className={`font-medium text-base ${
                        isDark ? "text-white" : "text-gray-900"
                      }`}
                    >
                      {product.name}
                    </h3>
                    {getStatusBadge(product.isActive)}
                  </div>
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex items-center gap-1 text-sm ${
                        isDark ? "text-gray-400" : "text-gray-600"
                      }`}
                    >
                      <DollarOutlined />
                      <span className="font-medium">
                        {formatPrice(product.price, product.currency)}
                      </span>
                    </div>
                    {product.description && (
                      <p
                        className={`text-sm truncate max-w-md ${
                          isDark ? "text-gray-400" : "text-gray-600"
                        }`}
                      >
                        {product.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right side - Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={e => {
                    e.stopPropagation();
                    onView(product.id);
                  }}
                  className={`flex items-center gap-1 px-3 py-2 border rounded-lg transition-colors text-sm cursor-pointer ${
                    isDark
                      ? "border-gray-600 text-gray-300 hover:bg-gray-700"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <EyeOutlined />
                  <span className="hidden sm:inline">View</span>
                </button>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    onEdit(product.id);
                  }}
                  className="flex items-center gap-1 px-3 py-2 bg-blue-600 !text-white rounded-lg hover:bg-blue-700 transition-colors text-sm cursor-pointer"
                >
                  <EditOutlined />
                  <span className="hidden sm:inline">Edit</span>
                </button>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    handleDelete(product);
                  }}
                  className="flex items-center gap-1 px-3 py-2 bg-red-600 !text-white rounded-lg hover:bg-red-700 transition-colors text-sm cursor-pointer"
                >
                  <DeleteOutlined />
                  <span className="hidden sm:inline">Delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {tableProps && tableProps.pagination && (
        <div
          className={`flex items-center justify-center md:justify-end mt-6 px-2 md:px-4 py-3 border-t ${
            isDark ? "border-gray-700" : "border-gray-200"
          }`}
        >
          <Pagination
            current={tableProps.pagination.current || 1}
            total={tableProps.pagination.total || 0}
            pageSize={tableProps.pagination.pageSize || 20}
            onChange={page => setCurrent(page)}
            onShowSizeChange={(current, size) => {
              setCurrent(1);
            }}
            showSizeChanger={window.innerWidth > 768}
            showTotal={(total, range) =>
              window.innerWidth > 640
                ? `${range[0]}-${range[1]} of ${total} products`
                : `${range[0]}-${range[1]} / ${total}`
            }
            pageSizeOptions={["10", "20", "50", "100"]}
            size={window.innerWidth > 640 ? "default" : "small"}
            showLessItems={window.innerWidth <= 768}
            responsive={true}
          />
        </div>
      )}
    </div>
  );
}
