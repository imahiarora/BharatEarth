package com.bharatearth.system;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;

/** Mirrors {@code shared/types/system.ts#SystemStatusPayload}. */
public record SystemStatusResponse(
    Status status, boolean databaseReachable, boolean cacheReachable, String version, Instant serverTime) {

  /** Lowercase JSON values ({@code "online"}, ...) to match the frontend's {@code SystemStatus} union exactly. */
  public enum Status {
    @JsonProperty("online")
    ONLINE,
    @JsonProperty("degraded")
    DEGRADED,
    @JsonProperty("offline")
    OFFLINE
  }
}
