package com.bharatearth.config.security;

import com.bharatearth.common.response.ApiErrorResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

/**
 * Ensures a request rejected by role/authority checks (e.g. a non-admin calling a write endpoint)
 * gets the same {@link ApiErrorResponse} JSON shape as every other API error. Filter-chain-level
 * counterpart to {@code GlobalExceptionHandler}'s {@code AccessDeniedException} handler, which
 * only covers denials thrown from inside a controller method.
 */
@Component
public class RestAccessDeniedHandler implements AccessDeniedHandler {

  private final ObjectMapper objectMapper;

  public RestAccessDeniedHandler(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  @Override
  public void handle(
      HttpServletRequest request, HttpServletResponse response, AccessDeniedException accessDeniedException)
      throws java.io.IOException {
    ApiErrorResponse body =
        ApiErrorResponse.builder()
            .status(HttpStatus.FORBIDDEN.value())
            .code("ACCESS_DENIED")
            .message("You do not have permission to perform this action")
            .path(request.getRequestURI())
            .timestamp(Instant.now())
            .build();

    response.setStatus(HttpStatus.FORBIDDEN.value());
    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
    objectMapper.writeValue(response.getWriter(), body);
  }
}
