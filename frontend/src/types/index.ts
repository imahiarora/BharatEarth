export type SystemStatus = "online" | "degraded" | "offline";

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: string;
  description?: string;
}

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  durationMs?: number;
}

export interface ApiErrorShape {
  status: number;
  message: string;
  code?: string;
  details?: unknown;
}

/** Mirrors the backend's `ApiResponse<T>` envelope — every successful API response is wrapped in this. */
export interface ApiEnvelope<T> {
  data: T;
  timestamp: string;
}
