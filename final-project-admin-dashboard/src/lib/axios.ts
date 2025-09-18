import { publicEnv } from "@/config/env";
import axios, { AxiosRequestConfig, AxiosResponse } from "axios";
import { Session } from "next-auth";

declare module "axios" {
  interface AxiosRequestConfig {
    skipAuth?: boolean;
    isFormData?: boolean;
    customHeaders?: Record<string, string>;
  }
}

interface RequestOptions extends AxiosRequestConfig {
  skipAuth?: boolean;
  isFormData?: boolean;
  customHeaders?: Record<string, string>;
}

export const createAxiosInstance = (session: Session | null = null) => {
  const instance = axios.create({
    timeout: 30000,
  });

  instance.interceptors.request.use(
    async (config: any) => {
      const requestConfig = config as RequestOptions;

      // Handle FormData - don't set Content-Type, let browser set it with boundary
      if (requestConfig.data instanceof FormData) {
        // Don't set Content-Type for FormData, browser will set it automatically
        delete config.headers["Content-Type"];
      } else if (!requestConfig.isFormData) {
        config.headers["Content-Type"] = "application/json";
      }

      if (requestConfig.customHeaders) {
        Object.assign(config.headers, requestConfig.customHeaders);
      }

      if (!requestConfig.skipAuth && session?.accessToken) {
        config.headers.Authorization = `Bearer ${session.accessToken}`;
      }

      return config;
    },
    error => Promise.reject(error)
  );

  instance.interceptors.response.use(
    (response: AxiosResponse) => response,
    async error => {
      return Promise.reject(error);
    }
  );

  return instance;
};

// Default instance without auth
export const axiosInstance = createAxiosInstance();

export const createApi = (instance: typeof axiosInstance) => ({
  get: (url: string, config?: RequestOptions) => instance.get(url, config),

  post: (url: string, data?: any, config?: RequestOptions) => {
    // Don't manually set Content-Type for FormData, let browser handle it
    return instance.post(url, data, config);
  },

  put: (url: string, data?: any, config?: RequestOptions) =>
    instance.put(url, data, config),

  delete: (url: string, config?: RequestOptions) =>
    instance.delete(url, config),

  uploadFile: (url: string, formData: FormData, config?: RequestOptions) =>
    instance.post(url, formData, config),

  downloadFile: (url: string, config?: RequestOptions) =>
    instance.get(url, {
      ...config,
      responseType: "blob",
    }),

  forceDownloadDocument: async (
    id: string,
    fileName?: string,
    config?: RequestOptions
  ) => {
    const response = await instance.get(
      `${publicEnv.API_BASE_URL}/documents/${id}/download`,
      {
        ...config,
        skipAuth: false,
      }
    );

    const url = response.data?.data?.url;
    if (!url) throw new Error("No download URL returned from server");

    const fileResp = await fetch(url);
    const blob = await fileResp.blob();

    const link = document.createElement("a");
    const objectUrl = window.URL.createObjectURL(blob);
    link.href = objectUrl;
    link.download = fileName ? `${fileName}.pdf` : "document.pdf";
    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    window.URL.revokeObjectURL(objectUrl);
  },

  public: {
    get: (url: string, config?: RequestOptions) =>
      instance.get(url, { ...config, skipAuth: true }),

    post: (url: string, data?: any, config?: RequestOptions) =>
      instance.post(url, data, { ...config, skipAuth: true }),
  },
});

export const api = createApi(axiosInstance);

export default axiosInstance;
