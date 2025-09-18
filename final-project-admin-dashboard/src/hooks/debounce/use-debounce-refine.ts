import { useTable } from "@refinedev/antd";
import { BaseRecord, CrudFilters, CrudOperators } from "@refinedev/core";
import { useCallback } from "react";
import { useDebounce } from "./use-debounce";

type FieldOperators = Exclude<CrudOperators, "or" | "and">;
type Behavior = "merge" | "replace";

interface UseDebounceRefineOptions {
  delay?: number;
  resource: string;
  filters?: CrudFilters;
  sorters?: any;
  pagination?: any;
  syncWithLocation?: boolean;
}

export function useDebounceSearch<TData extends BaseRecord = BaseRecord>(
  options: UseDebounceRefineOptions
) {
  const {
    delay = 300,
    resource,
    filters = [],
    sorters,
    pagination,
    syncWithLocation = true,
  } = options;

  const {
    setFilters,
    setSorters,
    setCurrent,
    tableQueryResult,
    tableProps,
    ...rest
  } = useTable<TData>({
    resource,
    filters: { initial: filters },
    sorters,
    pagination: {
      pageSize: 20,
      ...pagination,
    },
    syncWithLocation,
  });

  const [debouncedSetFilters] = useDebounce(setFilters, { delay });

  const search = useCallback(
    (
      field: string,
      operator: FieldOperators,
      value: any,
      behavior: Behavior = "replace"
    ) => {
      const newFilters: CrudFilters = value ? [{ field, operator, value }] : [];
      debouncedSetFilters(newFilters, behavior);
    },
    [debouncedSetFilters]
  );

  const multiSearch = useCallback(
    (
      searchFilters: Array<{
        field: string;
        operator: FieldOperators;
        value: any;
      }>,
      behavior: Behavior = "replace"
    ) => {
      const newFilters: CrudFilters = searchFilters.filter(
        f => f.value != null && f.value !== ""
      );
      debouncedSetFilters(newFilters, behavior);
    },
    [debouncedSetFilters]
  );

  return {
    search,
    multiSearch,
    tableQueryResult,
    tableProps,
    setFilters: debouncedSetFilters,
    setSorters,
    setCurrent,
    ...rest,
  };
}
