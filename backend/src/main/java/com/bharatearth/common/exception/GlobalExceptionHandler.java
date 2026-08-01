package com.bharatearth.common.exception;

import com.bharatearth.common.response.ApiErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Translates every exception that escapes a controller into the shared {@link ApiErrorResponse}
 * shape, so API consumers never see a raw stack trace or framework-specific error body.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

  private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

  @ExceptionHandler(ApiException.class)
  public ResponseEntity<ApiErrorResponse> handleApiException(ApiException ex, HttpServletRequest request) {
    log.warn("API exception [{}]: {}", ex.getCode(), ex.getMessage());
    return respond(ex.getStatus(), ex.getCode(), ex.getMessage(), request, null);
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ApiErrorResponse> handleValidationException(
      MethodArgumentNotValidException ex, HttpServletRequest request) {
    List<ApiErrorResponse.FieldViolation> violations =
        ex.getBindingResult().getFieldErrors().stream()
            .map(
                error ->
                    ApiErrorResponse.FieldViolation.builder()
                        .field(error.getField())
                        .message(error.getDefaultMessage())
                        .build())
            .toList();

    return respond(
        HttpStatus.BAD_REQUEST, "VALIDATION_FAILED", "One or more fields failed validation", request, violations);
  }

  @ExceptionHandler(HttpMessageNotReadableException.class)
  public ResponseEntity<ApiErrorResponse> handleMalformedRequest(
      HttpMessageNotReadableException ex, HttpServletRequest request) {
    return respond(
        HttpStatus.BAD_REQUEST, "MALFORMED_REQUEST", "The request body could not be parsed", request, null);
  }

  @ExceptionHandler(AccessDeniedException.class)
  public ResponseEntity<ApiErrorResponse> handleAccessDenied(AccessDeniedException ex, HttpServletRequest request) {
    return respond(
        HttpStatus.FORBIDDEN, "ACCESS_DENIED", "You do not have permission to perform this action", request, null);
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ApiErrorResponse> handleUnexpected(Exception ex, HttpServletRequest request) {
    log.error("Unhandled exception while processing {} {}", request.getMethod(), request.getRequestURI(), ex);
    return respond(
        HttpStatus.INTERNAL_SERVER_ERROR,
        "INTERNAL_ERROR",
        "An unexpected error occurred. The incident has been logged.",
        request,
        null);
  }

  private ResponseEntity<ApiErrorResponse> respond(
      HttpStatus status,
      String code,
      String message,
      HttpServletRequest request,
      List<ApiErrorResponse.FieldViolation> details) {
    ApiErrorResponse body =
        ApiErrorResponse.builder()
            .status(status.value())
            .code(code)
            .message(message)
            .path(request.getRequestURI())
            .timestamp(Instant.now())
            .details(details)
            .build();
    return ResponseEntity.status(status).body(body);
  }
}
