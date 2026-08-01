package com.bharatearth.auth.token;

import com.bharatearth.user.RoleName;
import com.bharatearth.user.UserPrincipal;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Issues and validates the platform's JWT access tokens. Tokens are self-contained (subject +
 * roles), signed with HMAC-SHA256, and carry a unique id ({@code jti}) so a specific token can be
 * revoked via {@link TokenBlacklistService} without needing server-side session state for every
 * request.
 */
@Service
public class JwtService {

  private static final String ROLES_CLAIM = "roles";

  private final SecretKey signingKey;
  private final long expirationSeconds;

  public JwtService(
      @Value("${bharat-earth.jwt.secret}") String secret,
      @Value("${bharat-earth.jwt.expiration-seconds:3600}") long expirationSeconds) {
    this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    this.expirationSeconds = expirationSeconds;
  }

  public long getExpirationSeconds() {
    return expirationSeconds;
  }

  public String generateToken(UserPrincipal principal) {
    Instant now = Instant.now();
    List<String> roleNames = principal.getRoles().stream().map(RoleName::name).toList();

    return Jwts.builder()
        .id(UUID.randomUUID().toString())
        .subject(principal.getId().toString())
        .claim("email", principal.getUsername())
        .claim(ROLES_CLAIM, roleNames)
        .issuedAt(Date.from(now))
        .expiration(Date.from(now.plusSeconds(expirationSeconds)))
        .signWith(signingKey)
        .compact();
  }

  /**
   * Parses and validates a token's signature and expiry, returning its claims. Throws {@link
   * io.jsonwebtoken.JwtException} (or a subclass, e.g. {@code ExpiredJwtException}) if the token
   * is invalid, tampered with, or expired.
   */
  public Claims parseClaims(String token) {
    return Jwts.parser().verifyWith(signingKey).build().parseSignedClaims(token).getPayload();
  }

  public UUID extractUserId(Claims claims) {
    return UUID.fromString(claims.getSubject());
  }

  public String extractJti(Claims claims) {
    return claims.getId();
  }

  public Instant extractExpiration(Claims claims) {
    return claims.getExpiration().toInstant();
  }

  @SuppressWarnings("unchecked")
  public Set<RoleName> extractRoles(Claims claims) {
    List<String> roleNames = claims.get(ROLES_CLAIM, List.class);
    return roleNames.stream().map(RoleName::valueOf).collect(Collectors.toSet());
  }
}
