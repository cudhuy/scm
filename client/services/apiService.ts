/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchPrivate, fetchPublic } from '@/lib/fetchApi';

/**
 * Các options cho request API
 */
type ApiRequestOptions = {
  params?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
  usePrivate?: boolean; // flag để dùng private API
  cache?: RequestCache; // Tùy chọn cache của Next.js: 'force-cache', 'no-store', etc.
  next?: {
    revalidate?: number | false; // cho ISR
    tags?: string[]; // cho on-demand revalidation
  };
  timeout?: number; // timeout tùy chọn
  skipAuthRedirect?: boolean; // Add option to control auth redirect behavior
  responseType?: 'json' | 'blob' | 'arrayBuffer' | 'text'; // Option to specify response type
};

type ErrorHandler = (message: string) => void;

/**
 * Xử lý request API
 * Phương thức chung cho các loại request, hỗ trợ đầy đủ các tùy chọn của Next.js
 */
async function handleRequest<T, D = any>(
  method: 'get' | 'post' | 'put' | 'patch' | 'delete',
  url: string,
  data?: D | FormData,
  options: ApiRequestOptions = {},
  onError?: ErrorHandler,
): Promise<T> {
  const { usePrivate, params, headers, cache, next, timeout, skipAuthRedirect, responseType } =
    options;
  const fetchFn = usePrivate ? fetchPrivate : fetchPublic;

  try {
    const fetchOptions: any = {
      method,
      headers,
      cache,
      next,
      params,
      timeout,
      skipAuthRedirect,
      responseType,
    };

    if (method !== 'get' && data !== undefined) {
      if (data instanceof FormData) {
        fetchOptions.body = data;
      } else {
        fetchOptions.body = JSON.stringify(data);
      }
    }

    return await fetchFn<T>(url, fetchOptions);
  } catch (error: any) {
    const message = error.message;
    if (onError) onError(message);
    throw error;
  }
}

/**
 * API Service - tương tự với interface của axios nhưng tận dụng
 * fetch và các tính năng caching của Next.js 15
 */
export const apiService = {
  /**
   * GET request
   * Mặc định sử dụng `force-cache` trừ khi được chỉ định khác đi
   */
  get<T>(url: string, options?: ApiRequestOptions): Promise<T> {
    return handleRequest<T>('get', url, undefined, {
      ...options,
    });
  },

  /**
   * POST request
   * Mặc định sử dụng `no-store` vì POST thường dùng để thay đổi dữ liệu
   */
  post<T, D = any>(url: string, data?: D, options?: ApiRequestOptions): Promise<T> {
    return handleRequest<T, D>('post', url, data, {
      ...options,
    });
  },

  /**
   * PUT request
   */
  put<T, D = any>(url: string, data?: D, options?: ApiRequestOptions): Promise<T> {
    return handleRequest<T, D>('put', url, data, {
      ...options,
    });
  },

  /**
   * PATCH request
   */
  patch<T, D = any>(url: string, data?: D, options?: ApiRequestOptions): Promise<T> {
    return handleRequest<T, D>('patch', url, data, {
      ...options,
    });
  },

  /**
   * DELETE request
   */
  delete<T>(url: string, options?: ApiRequestOptions): Promise<T> {
    return handleRequest<T>('delete', url, undefined, {
      ...options,
    });
  },

  /**
   * GET file request
   * Specialized method for downloading files (returns Blob by default)
   */
  getFile<T = Blob>(url: string, options?: Omit<ApiRequestOptions, 'responseType'>): Promise<T> {
    return handleRequest<T>('get', url, undefined, {
      ...options,
      responseType: 'blob',
      cache: 'no-store', // Files should usually not be cached
    });
  },

  /**
   * Shorthand method specifically for generating QR codes
   */
  generateQR(orderId: string | Guid): Promise<Blob> {
    return this.getFile<Blob>(`generate-qr/${orderId}`, {
      usePrivate: true,
    });
  },
};

// Shorthand exports với alias cho các thói quen từ axios
export const api = apiService;

// Helper type for GUID
type Guid = string;
