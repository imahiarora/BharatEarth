package com.bharatearth.auth.token;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Service;

/**
 * Tracks revoked JWTs by id ({@code jti}) in an in-memory map, so a specific token can be
 * invalidated by logout despite JWTs otherwise being stateless and valid until their own expiry.
 * Expired entries are swept lazily on lookup — there's no need to keep a blacklist entry around
 * once the token it refers to would have expired anyway.
 */
@Service
public class TokenBlacklistService {

  private final Map<String, Instant> revokedUntil = new ConcurrentHashMap<>();

  public void revoke(String jti, Instant tokenExpiresAt) {
    if (!tokenExpiresAt.isAfter(Instant.now())) {
      return; // already expired — nothing to blacklist
    }
    revokedUntil.put(jti, tokenExpiresAt);
  }

  public boolean isRevoked(String jti) {
    Instant expiresAt = revokedUntil.get(jti);
    if (expiresAt == null) {
      return false;
    }
    if (!expiresAt.isAfter(Instant.now())) {
      revokedUntil.remove(jti);
      return false;
    }
    return true;
  }
}
