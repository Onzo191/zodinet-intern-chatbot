"use client";

import { ColorModeContext } from "@/contexts/color-mode";
import { formatDateLocal } from "@/lib/formatDate";
import { IProductCard } from "@/types";
import { CalendarOutlined, DollarOutlined, EyeOutlined, LinkOutlined, ShopOutlined, TagOutlined } from "@ant-design/icons";
import { useOne, useShow } from "@refinedev/core";
import { Drawer } from "antd";
import { useContext } from "react";

interface ProductCardViewDrawerProps {
  selectedId: string;
  open: boolean;
  onClose: () => void;
}

export function ProductCardViewDrawer({
  selectedId,
  open,
  onClose,
}: ProductCardViewDrawerProps) {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === 'dark';

  return (
    <Drawer
      title={
        <div className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Product Details
        </div>
      }
      open={open}
      onClose={onClose}
      width={720}
      className={isDark ? 'dark-drawer' : ''}
      style={{
        background: isDark ? '#1f2937' : '#ffffff'
      }}
    >
      {selectedId && <ProductCardDetailsContent id={selectedId} />}
    </Drawer>
  );
}

function ProductCardDetailsContent({ id }: { id: string }) {
  const { mode } = useContext(ColorModeContext);
  const isDark = mode === 'dark';

  const { query } = useShow<IProductCard>({
    resource: "product-cards",
    id,
  });

  const { data, isLoading } = query;
  const product = data?.data;

  const org = useOne({
    resource: "organizations",
    id: product?.organizationId || "",
    queryOptions: { enabled: !!product?.organizationId },
  })?.data?.data;

  const site = useOne({
    resource: "sites",
    id: product?.siteId || "",
    queryOptions: { enabled: !!product?.siteId },
  })?.data?.data;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Loading...
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Product not found
        </div>
      </div>
    );
  }

  const fmt = (d?: string | Date | null) =>
    d ? formatDateLocal(d) : "—";

  return (
    <div className="space-y-6">
      {/* Product Image */}
      {product.s3Key && (
        <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="flex items-center gap-2 mb-4">
            <EyeOutlined className={isDark ? 'text-blue-400' : 'text-blue-600'} />
            <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Product Image</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <img
              src={product.s3Key}
              alt={product.name}
              className="w-full sm:w-64 h-48 object-cover rounded-lg border"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                target.nextElementSibling?.classList.remove('hidden');
              }}
            />
            <div className={`hidden p-4 border-2 border-dashed rounded-lg w-full sm:w-64 h-48 flex items-center justify-center ${isDark ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'}`}>
              <div className="text-center">
                <EyeOutlined className="text-2xl mb-2" />
                <p>Image not available</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <a
                href={product.s3Key}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors cursor-pointer ${isDark
                    ? 'border-blue-600 text-blue-400 hover:bg-blue-600/10'
                    : 'border-blue-600 text-blue-600 hover:bg-blue-50'
                  }`}
              >
                <LinkOutlined />
                View Full Image
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Basic Information */}
      <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center gap-2 mb-4">
          <TagOutlined className={isDark ? 'text-green-400' : 'text-green-600'} />
          <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Basic Information</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Product ID
            </label>
            <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
              {product.id}
            </div>
          </div>
          <div>
            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Name
            </label>
            <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
              {product.name}
            </div>
          </div>
          <div className="md:col-span-2">
            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Description
            </label>
            <div className={`p-3 rounded border min-h-[80px] ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
              {product.description || "—"}
            </div>
          </div>
          <div className="md:col-span-2">
            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Specifications
            </label>
            <div className={`p-3 rounded border min-h-[100px] ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
              {product.specs ? (
                <pre className="whitespace-pre-wrap text-sm">
                  {JSON.stringify(product.specs, null, 2)}
                </pre>
              ) : (
                "—"
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Pricing & Links */}
      <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center gap-2 mb-4">
          <DollarOutlined className={isDark ? 'text-yellow-400' : 'text-yellow-600'} />
          <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Pricing & Links</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Price
            </label>
            <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
              {product.price} {product.currency}
            </div>
          </div>
          <div>
            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Status
            </label>
            <div className="p-3">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${product.isActive
                  ? 'bg-green-100 text-green-800 border border-green-200'
                  : 'bg-red-100 text-red-800 border border-red-200'
                }`}>
                {product.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
          {product.productUrl && (
            <div className="md:col-span-2">
              <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Product URL
              </label>
              <div className="p-3">
                <a
                  href={product.productUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors cursor-pointer ${isDark
                      ? 'border-blue-600 text-blue-400 hover:bg-blue-600/10'
                      : 'border-blue-600 text-blue-600 hover:bg-blue-50'
                    }`}
                >
                  <LinkOutlined />
                  Visit Product Page
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Organization & Site */}
      <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center gap-2 mb-4">
          <ShopOutlined className={isDark ? 'text-purple-400' : 'text-purple-600'} />
          <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Organization & Site</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Organization
            </label>
            <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
              {org?.name || product.organizationId}
            </div>
          </div>
          <div>
            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Site
            </label>
            <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
              {site?.name || product.siteId}
            </div>
          </div>
        </div>
      </div>

      {/* Audit Information */}
      <div className={`p-6 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center gap-2 mb-4">
          <CalendarOutlined className={isDark ? 'text-indigo-400' : 'text-indigo-600'} />
          <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Audit Information</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Created By
            </label>
            <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
              {product.createdById || "—"}
            </div>
          </div>
          <div>
            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Updated By
            </label>
            <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
              {product.updatedById || "—"}
            </div>
          </div>
          {product.createdAt && (
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Created At
              </label>
              <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                {fmt(product.createdAt)}
              </div>
            </div>
          )}
          {product.updatedAt && (
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Updated At
              </label>
              <div className={`p-3 rounded border ${isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>
                {fmt(product.updatedAt)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
