package com.bharatearth.auth.token;

import com.bharatearth.user.RoleName;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Set;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Reads the {@code Authorization: Bearer <token>} header, validates the JWT (signature, expiry,
 * and blacklist status), and — if valid — populates the {@link SecurityContextHolder} with an
 * authenticated principal built directly from the token's claims. This deliberately avoids a
 * store round-trip on every request; the token itself is the source of truth for identity and
 * roles for the lifetime of its validity.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

  private static final Logger log = LoggerFactory.getLogger(JwtAuthenticationFilter.class);
  private static final String BEARER_PREFIX = "Bearer ";

  private final JwtService jwtService;
  private final TokenBlacklistService tokenBlacklistService;

  public JwtAuthenticationFilter(JwtService jwtService, TokenBlacklistService tokenBlacklistService) {
    this.jwtService = jwtService;
    this.tokenBlacklistService = tokenBlacklistService;
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {
    String token = extractToken(request);

    if (token != null) {
      try {
        Claims claims = jwtService.parseClaims(token);
        String jti = jwtService.extractJti(claims);

        if (tokenBlacklistService.isRevoked(jti)) {
          log.debug("Rejected revoked token [{}]", jti);
        } else {
          authenticate(claims);
        }
      } catch (JwtException | IllegalArgumentException ex) {
        log.debug("Rejected invalid token: {}", ex.getMessage());
      }
    }

    filterChain.doFilter(request, response);
  }

  private void authenticate(Claims claims) {
    UUID userId = jwtService.extractUserId(claims);
    Set<RoleName> roles = jwtService.extractRoles(claims);

    var authorities =
        roles.stream().map(role -> (GrantedAuthority) new SimpleGrantedAuthority("ROLE_" + role.name())).toList();

    var authentication = new UsernamePasswordAuthenticationToken(userId, null, authorities);
    SecurityContextHolder.getContext().setAuthentication(authentication);
  }

  private String extractToken(HttpServletRequest request) {
    String header = request.getHeader("Authorization");
    if (header != null && header.startsWith(BEARER_PREFIX)) {
      return header.substring(BEARER_PREFIX.length());
    }
    return null;
  }
}
