"use client";

import { useDebounceSearch } from "@/hooks/debounce/use-debounce-refine";
import { useDebounceValue } from "@/hooks/debounce/use-debounce-value";
import { IProductCard } from "@/types";
import { useDelete, useList } from "@refinedev/core";
import { Modal, message } from "antd";
import { useEffect, useMemo, useState } from "react";
import { ProductCardDrawers } from "./ProductCardDrawers";
import { ProductCardFilters } from "./ProductCardFilters";
import { ProductCardHeader } from "./ProductCardHeader";
import { ProductCardStatistics } from "./ProductCardStatistics";
import { ProductCardTable } from "./ProductCardTable";
import { ProductCardViewDrawer } from "./ProductCardViewDrawer";

export function ProductCardList() {
  const [productViewOpen, setProductViewOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortBy, setSortBy] = useState<string>('newest');

  const [editDrawerOpen, setEditDrawerOpen] = useState(false);
  const [createDrawerOpen, setCreateDrawerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<
    IProductCard | undefined
  >(undefined);

  // Debounce search text
  const debouncedSearchText = useDebounceValue(searchText, 300);

  // Use debounced search like conversations
  const {
    multiSearch,
    tableQueryResult,
    tableProps,
    setSorters,
    setCurrent
  } = useDebounceSearch<IProductCard>({
    resource: "product-cards",
    delay: 300,
    pagination: { pageSize: 10 },
    sorters: {
      initial: [{ field: "createdAt", order: "desc" }],
    },
  });

  // Apply filters when search, status, or sort changes (like conversations)
  useEffect(() => {
    const filters = [
      ...(debouncedSearchText
        ? [
          {
            field: "name",
            operator: "contains" as const,
            value: debouncedSearchText,
          },
        ]
        : []),
      ...(statusFilter === 'active'
        ? [{ field: "isActive", operator: "eq" as const, value: true }]
        : []),
      ...(statusFilter === 'inactive'
        ? [{ field: "isActive", operator: "eq" as const, value: false }]
        : []),
    ];

    multiSearch(filters, "replace");
  }, [debouncedSearchText, statusFilter, multiSearch]);

  // Apply sorting when sortBy changes
  useEffect(() => {
    const getSorters = () => {
      switch (sortBy) {
        case 'oldest':
          return [{ field: "createdAt", order: "asc" as const }];
        case 'name-asc':
          return [{ field: "name", order: "asc" as const }];
        case 'name-desc':
          return [{ field: "name", order: "desc" as const }];
        case 'price-asc':
          return [{ field: "price", order: "asc" as const }];
        case 'price-desc':
          return [{ field: "price", order: "desc" as const }];
        case 'newest':
        default:
          return [{ field: "createdAt", order: "desc" as const }];
      }
    };

    setSorters(getSorters());
  }, [sortBy, setSorters]);

  const handleSearchChange = (value: string) => {
    setSearchText(value);
  };

  const handleStatusFilter = (status: 'all' | 'active' | 'inactive') => {
    setStatusFilter(status);
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
  };

  const productCards: IProductCard[] = tableQueryResult?.data?.data || [];
  const totalProducts = tableQueryResult?.data?.total || 0;

  const { data: allProductsData } = useList<IProductCard>({
    resource: "product-cards",
    pagination: { mode: "off" },
  });
  const allProducts: IProductCard[] = allProductsData?.data || [];

  const { mutate: deleteProduct } = useDelete();

  const stats = useMemo(() => {
    const total = totalProducts;
    const activeProducts = allProducts.filter(p => p.isActive).length;
    const withPrice = allProducts.filter(p => !!p.price).length;

    return { total, activeProducts, withPrice };
  }, [allProducts, totalProducts]);

  const handleEdit = (id: string) => {
    const product = productCards.find(p => p.id === id);
    setSelectedProduct(product);
    setEditDrawerOpen(true);
  };

  const handleDelete = (id: string) => {
    const product = productCards.find(p => p.id === id);
    if (!product) return;

    Modal.confirm({
      title: 'Xác nhận xóa sản phẩm',
      content: (
        <div>
          <p>Bạn có chắc chắn muốn xóa sản phẩm này không?</p>
          <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
            <strong>Tên sản phẩm:</strong> {product.name}
            <br />
            <strong>Mô tả:</strong> {product.description || 'Không có mô tả'}
            <br />
            <strong>Giá:</strong> {product.price ? `${product.price.toLocaleString()} VNĐ` : 'Chưa có giá'}
          </div>
          <p style={{ color: '#ff4d4f', marginTop: '8px' }}>
            <strong>Cảnh báo:</strong> Hành động này không thể hoàn tác!
          </p>
        </div>
      ),
      okText: 'Xóa',
      cancelText: 'Hủy',
      okType: 'danger',
      width: 500,
      onOk() {
        deleteProduct(
          {
            resource: "product-cards",
            id: id,
          },
          {
            onSuccess: () => {
              message.success('Xóa sản phẩm thành công!');
              tableQueryResult?.refetch();
            },
            onError: (error) => {
              console.error('Delete error:', error);
              message.error('Có lỗi xảy ra khi xóa sản phẩm!');
            },
          }
        );
      },
    });
  };

  const handleView = (id: string) => {
    setSelectedId(id);
    setProductViewOpen(true);
  };

  return (
    <div style={{ padding: "24px" }}>
      <ProductCardHeader
        onRefresh={() => tableQueryResult?.refetch()}
        isLoading={tableQueryResult?.isLoading}
        onAddProduct={() => {
          setSelectedProduct(undefined);
          setCreateDrawerOpen(true);
        }}
      />

      <ProductCardStatistics stats={stats} />

      <ProductCardFilters
        searchText={searchText}
        onSearchChange={handleSearchChange}
        onStatusFilter={handleStatusFilter}
        currentStatus={statusFilter}
        onSortChange={handleSortChange}
        currentSort={sortBy}
      />

      <ProductCardTable
        tableProps={tableProps}
        isLoading={tableQueryResult?.isLoading}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
        setCurrent={setCurrent}
      />

      {selectedId && (
        <ProductCardViewDrawer
          selectedId={selectedId}
          open={productViewOpen}
          onClose={() => setProductViewOpen(false)}
        />
      )}

      <ProductCardDrawers
        product={selectedProduct}
        editDrawerOpen={editDrawerOpen}
        createDrawerOpen={createDrawerOpen}
        onEditDrawerClose={() => setEditDrawerOpen(false)}
        onCreateDrawerClose={() => setCreateDrawerOpen(false)}
      />
    </div>
  );
}
