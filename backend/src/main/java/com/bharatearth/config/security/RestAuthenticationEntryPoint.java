package com.bharatearth.config.security;

import com.bharatearth.common.response.ApiErrorResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

/**
 * Ensures a request rejected for missing/invalid authentication gets the same
 * {@link ApiErrorResponse} JSON shape as every other API error, instead of Spring Security's
 * default empty 403 body. This runs at the filter-chain level, before the DispatcherServlet, so
 * it cannot be handled by {@code GlobalExceptionHandler}.
 */
@Component
public class RestAuthenticationEntryPoint implements AuthenticationEntryPoint {

  private final ObjectMapper objectMapper;

  public RestAuthenticationEntryPoint(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  @Override
  public void commence(
      HttpServletRequest request, HttpServletResponse response, AuthenticationException authException)
      throws java.io.IOException {
    ApiErrorResponse body =
        ApiErrorResponse.builder()
            .status(HttpStatus.UNAUTHORIZED.value())
            .code("UNAUTHENTICATED")
            .message("Authentication is required to access this resource")
            .path(request.getRequestURI())
            .timestamp(Instant.now())
            .build();

    response.setStatus(HttpStatus.UNAUTHORIZED.value());
    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
    objectMapper.writeValue(response.getWriter(), body);
  }
}
