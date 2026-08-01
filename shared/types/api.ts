/**
 * Mirrors `com.bharatearth.common.response.ApiResponse<T>`. Every successful
 * backend response is wrapped in this envelope.
 */
export interface ApiSuccessEnvelope<T> {
  data: T;
  timestamp: string;
}

/**
 * Mirrors `com.bharatearth.common.response.ApiErrorResponse`. Every non-2xx
 * backend response is wrapped in this envelope.
 */
export interface ApiErrorEnvelope {
  status: number;
  code: string;
  message: string;
  path?: string;
  timestamp: string;
  details?: Array<{ field: string; message: string }>;
}
