// HTTP client with environment-driven base URL
import { ApiError, type ApiErrorResponse } from "./types";

const getBaseUrl = (): string => {
  const baseUrl = import.meta.env.VITE_API_BASE_URL;
  if (!baseUrl) {
    console.warn(
      "VITE_API_BASE_URL not set. Using default: https://qh6hjtm8-3000.inc1.devtunnels.ms"
    );
    return "https://qh6hjtm8-3000.inc1.devtunnels.ms";
  }
  return baseUrl;
};

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

async function parseErrorResponse(response: Response): Promise<ApiErrorResponse> {
  try {
    const data = await response.json();
    return {
      message: data.message || `Request failed with status ${response.status}`,
      code: data.code,
      statusCode: response.status,
      errors: data.errors,
    };
  } catch {
    return {
      message: `Request failed with status ${response.status}`,
      statusCode: response.status,
    };
  }
}

export async function httpClient<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, headers, ...restOptions } = options;

  const config: RequestInit = {
    ...restOptions,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...headers,
    },
  };

  if (body !== undefined) {
    config.body = JSON.stringify(body);
  }

  const url = `${getBaseUrl()}${endpoint}`;

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      const errorResponse = await parseErrorResponse(response);
      throw new ApiError(errorResponse);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return await response.json();
  } catch (error) {
    if (ApiError.isApiError(error)) {
      throw error;
    }

    // Network or other errors
    throw new ApiError({
      message: error instanceof Error ? error.message : "Network error occurred",
      statusCode: 0,
    });
  }
}

// Convenience methods
export const http = {
  get: <T>(endpoint: string, options?: Omit<RequestOptions, "method" | "body">) =>
    httpClient<T>(endpoint, { ...options, method: "GET" }),

  post: <T>(endpoint: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    httpClient<T>(endpoint, { ...options, method: "POST", body }),

  put: <T>(endpoint: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    httpClient<T>(endpoint, { ...options, method: "PUT", body }),

  patch: <T>(endpoint: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    httpClient<T>(endpoint, { ...options, method: "PATCH", body }),

  delete: <T>(endpoint: string, options?: Omit<RequestOptions, "method" | "body">) =>
    httpClient<T>(endpoint, { ...options, method: "DELETE" }),
};
