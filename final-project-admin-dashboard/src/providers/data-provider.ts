"use client";

import type { DataProvider } from "@refinedev/core";
import type { AxiosInstance } from "axios";
import { useSession } from "next-auth/react";
import { stringify } from "query-string";

import { publicEnv } from "@/config/env/public";
import { createAxiosInstance } from "@/lib/axios";
import { generateFilter, generateSort } from "@/lib/utils";
import { DailyConversationMetric } from "@/types";

type MethodTypes = "get" | "delete" | "head" | "options";
type MethodTypesWithBody = "post" | "put" | "patch";

const transformResponseToArray = (
  response: any
): { data: any[]; total: number } => {
  // If response is already an array
  if (Array.isArray(response)) {
    return {
      data: response,
      total: response.length,
    };
  }

  // If response has structure: { data: [], message: "", statusCode: 200, meta: { totalItems: number } }
  if (response && response.data && Array.isArray(response.data)) {
    return {
      data: response.data,
      total:
        response.meta?.totalItems ||
        response.meta?.total ||
        response.data.length,
    };
  }

  // If response has structure: { items: [], total: number }
  if (response && response.items && Array.isArray(response.items)) {
    return {
      data: response.items,
      total: response.total || response.items.length,
    };
  }

  // If response has structure: { results: [], count: number }
  if (response && response.results && Array.isArray(response.results)) {
    return {
      data: response.results,
      total: response.count || response.results.length,
    };
  }

  // If response is a single object, wrap it in array
  if (response && typeof response === "object" && !Array.isArray(response)) {
    return {
      data: [response],
      total: 1,
    };
  }

  // Fallback: return empty array
  return {
    data: [],
    total: 0,
  };
};

const API_URL = publicEnv.API_BASE_URL;

export const useDataProvider = (
  apiUrl: string = API_URL
): Omit<Required<DataProvider>, "createMany" | "updateMany" | "deleteMany"> & {
  exportConversation: (params: {
    id: string;
    format?: "json" | "csv";
  }) => Promise<Blob>;
} => {
  const { data: session } = useSession();
  const httpClient: AxiosInstance = createAxiosInstance(session);

  return {
    getList: async ({ resource, pagination, filters, sorters, meta }) => {
      if (resource === "conversation-metrics") {
        const siteId = filters?.find((f: any) => f.field === "siteId")?.value;
        const period = filters?.find((f: any) => f.field === "period")?.value; // daily|weekly|monthly
        const days = filters?.find((f: any) => f.field === "days")?.value ?? 7;

        if (!siteId) {
          throw new Error("siteId is required for conversation-metrics");
        }

        const { data: convDataResp } = await httpClient.get(
          `${apiUrl}/conversation-metrics/${siteId}/analytics?days=${days}`
        );
        const convData: any[] = convDataResp.data || [];

        let msgData: any[] = [];
        if (period) {
          const { data: msgDataResp } = await httpClient.get(
            `${apiUrl}/messages/token-usage/period`,
            { params: { siteId, period } }
          );
          msgData = msgDataResp.data || [];
        }

        const mergedData: DailyConversationMetric[] = convData.map(conv => {
          const convDate = new Date(conv.date).toISOString().slice(0, 10); // yyyy-mm-dd
          const msg = msgData.find(
            m => new Date(m.period).toISOString().slice(0, 10) === convDate
          );

          return {
            date: conv.date,
            conversationCount: conv.conversationCount ?? 0,
            messageCount: msg?.messageCount ?? 0,
            avgDuration: conv.avgDuration ?? 0,
            handoffCount: conv.handoffCount ?? 0,
            handoffRate: conv.handoffRate ?? 0,
            aiResolvedCount: conv.aiResolvedCount ?? 0,
            aiResolvedRate: conv.aiResolvedRate ?? 0,
            totalTokenUsage: msg?.totalTokenUsage ?? 0,
            feedbacks: conv.feedbacks || [],
          };
        });

        return {
          data: mergedData,
          total: mergedData.length,
        };
      }

      // --- fallback cho resource khác ---
      const url = `${apiUrl}/${resource}`;
      const { current = 1, pageSize = 10, mode = "server" } = pagination ?? {};
      const { headers: headersFromMeta, method } = meta ?? {};
      const requestMethod = (method as MethodTypes) ?? "get";
      const queryFilters = generateFilter(filters);

      const query: { page?: number; limit?: number; sortBy?: string } = {};
      if (mode === "server") {
        query.page = current;
        query.limit = pageSize;
      }

      if (sorters?.length) {
        query.sortBy = sorters
          .map(
            sorter => `${sorter.field}:${sorter.order?.toUpperCase() || "ASC"}`
          )
          .join(",");
      }

      const combinedQuery = { ...query, ...queryFilters };
      const urlWithQuery = Object.keys(combinedQuery).length
        ? `${url}?${stringify(combinedQuery)}`
        : url;

      const { data: responseData, headers } = await httpClient[requestMethod](
        urlWithQuery,
        { headers: headersFromMeta }
      );
      const { data, total: transformedTotal } =
        transformResponseToArray(responseData);

      let total = transformedTotal;
      if (responseData?.meta?.totalItems) total = responseData.meta.totalItems;
      else if (headers["x-total-count"]) total = +headers["x-total-count"];

      return { data, total };
    },

    getMany: async ({ resource, ids, meta }) => {
      const { headers, method } = meta ?? {};
      const requestMethod = (method as MethodTypes) ?? "get";

      const { data } = await httpClient[requestMethod](
        `${apiUrl}/${resource}?${stringify({ id: ids })}`,
        { headers }
      );

      return {
        data,
      };
    },

    create: async ({ resource, variables, meta }) => {
      const url = `${apiUrl}/${resource}`;

      const { headers, method } = meta ?? {};
      const requestMethod = (method as MethodTypesWithBody) ?? "post";

      const { data } = await httpClient[requestMethod](url, variables, {
        headers,
      });

      // Extract the actual data from the API response structure
      const entityData = data?.data || data;

      return {
        data: entityData,
      };
    },

    update: async ({ resource, id, variables, meta }) => {
      const url = `${apiUrl}/${resource}/${id}`;

      const { headers, method } = meta ?? {};
      const requestMethod = (method as MethodTypesWithBody) ?? "patch";

      const { data } = await httpClient[requestMethod](url, variables, {
        headers,
      });

      // Extract the actual data from the API response structure
      const entityData = data?.data || data;

      return {
        data: entityData,
      };
    },

    getOne: async ({ resource, id, meta }) => {
      const url = `${apiUrl}/${resource}/${id}`;

      const { headers, method } = meta ?? {};
      const requestMethod = (method as MethodTypes) ?? "get";

      const { data: responseData } = await httpClient[requestMethod](url, {
        headers,
      });

      // Extract the actual data from the API response structure
      const entityData = responseData?.data || responseData;

      return {
        data: entityData,
      };
    },

    deleteOne: async ({ resource, id, variables, meta }) => {
      const url = `${apiUrl}/${resource}/${id}`;

      const { headers, method } = meta ?? {};
      const requestMethod = (method as MethodTypesWithBody) ?? "delete";

      const { data } = await httpClient[requestMethod](url, {
        data: variables,
        headers,
      });

      return {
        data,
      };
    },

    getApiUrl: () => {
      return apiUrl;
    },

    exportConversation: async ({ id, format = "json" }) => {
      if (!id) throw new Error("Conversation ID is required");

      const url = `${apiUrl}/conversations/${id}/export?format=${format}`;
      const response = await httpClient.get(url, {
        responseType: "blob",
      });
      return response.data; // Blob file
    },

    custom: async ({
      url,
      method,
      filters,
      sorters,
      payload,
      query,
      headers,
    }) => {
      const isAbsolute = url.startsWith("http");
      const fullUrl = isAbsolute ? url : `${apiUrl}/${url}`;

      let requestUrl = `${fullUrl}?`;

      if (sorters) {
        const generatedSort = generateSort(sorters);
        if (generatedSort) {
          const { _sort, _order } = generatedSort;
          const sortQuery = {
            _sort: _sort.join(","),
            _order: _order.join(","),
          };
          requestUrl = `${requestUrl}&${stringify(sortQuery)}`;
        }
      }

      if (filters) {
        const filterQuery = generateFilter(filters);
        requestUrl = `${requestUrl}&${stringify(filterQuery)}`;
      }

      if (query) {
        requestUrl = `${requestUrl}&${stringify(query)}`;
      }

      let axiosResponse;
      switch (method) {
        case "put":
        case "post":
        case "patch":
          axiosResponse = await httpClient[method](fullUrl, payload, {
            headers,
          });
          break;
        case "delete":
          axiosResponse = await httpClient.delete(fullUrl, {
            data: payload,
            headers: headers,
          });
          break;
        default:
          axiosResponse = await httpClient.get(requestUrl, {
            headers,
          });
          break;
      }

      const { data } = axiosResponse;

      return Promise.resolve({ data });
    },
  };
};
