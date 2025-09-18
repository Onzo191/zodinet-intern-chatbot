import type { CrudFilters, CrudOperators } from "@refinedev/core";

export const mapOperator = (operator: CrudOperators): string => {
  switch (operator) {
    case "eq":
      return "$eq";
    case "ne":
      return "$ne";
    case "gte":
      return "$gte";
    case "lte":
      return "$lte";
    case "gt":
      return "$gt";
    case "lt":
      return "$lt";
    case "contains":
      return "$ilike"; // Map contains to ilike for case-insensitive search
    case "in":
      return "$in";
    case "nin":
      return "$nin";
    default:
      return "$eq"; // default to equals
  }
};

export const generateFilter = (filters?: CrudFilters) => {
  const queryFilters: { [key: string]: string } = {};

  if (filters) {
    filters.map(filter => {
      if (filter.operator === "or" || filter.operator === "and") {
        throw new Error(
          `[@refinedev/simple-rest]: \`operator: ${filter.operator}\` is not supported. You can create custom data provider. https://refine.dev/docs/api-reference/core/providers/data-provider/#creating-a-data-provider`
        );
      }

      if ("field" in filter) {
        const { field, operator, value } = filter;

        if (field === "q") {
          queryFilters[field] = value;
          return;
        }

        if (field === "search") {
          // For backward compatibility - search in name field
          queryFilters["filter.name"] = `$ilike:${value}`;
          return;
        }

        const mappedOperator = mapOperator(operator);
        queryFilters[`filter.${field}`] = `${mappedOperator}:${value}`;
      }
    });
  }

  return queryFilters;
};
