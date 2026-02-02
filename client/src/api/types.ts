// API Error types

export interface ApiErrorResponse {
  message: string;
  code?: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  statusCode: number;
  code?: string;
  errors?: Record<string, string[]>;

  constructor(response: ApiErrorResponse) {
    super(response.message);
    this.name = "ApiError";
    this.statusCode = response.statusCode;
    this.code = response.code;
    this.errors = response.errors;
  }

  static isApiError(error: unknown): error is ApiError {
    return error instanceof ApiError;
  }
}
