/**
 * Mirrors `com.bharatearth.system.SystemStatusResponse.Status`, and matches the
 * frontend's own `SystemStatus` union in `frontend/src/types/index.ts`.
 */
export type SystemStatus = "online" | "degraded" | "offline";

/**
 * Mirrors `com.bharatearth.system.SystemStatusResponse`. Returned by
 * `GET /api/v1/system/status`.
 */
export interface SystemStatusPayload {
  status: SystemStatus;
  databaseReachable: boolean;
  cacheReachable: boolean;
  version: string;
  serverTime: string;
}
