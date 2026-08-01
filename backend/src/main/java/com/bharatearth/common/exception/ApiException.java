package com.bharatearth.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Base type for exceptions that should be translated into a structured {@code ApiErrorResponse}
 * by {@link GlobalExceptionHandler}. Domain-specific exceptions should extend this rather than
 * throwing raw {@link RuntimeException}s, so every failure carries an explicit HTTP status and
 * machine-readable error code.
 */
public class ApiException extends RuntimeException {

  private final HttpStatus status;
  private final String code;

  public ApiException(HttpStatus status, String code, String message) {
    super(message);
    this.status = status;
    this.code = code;
  }

  public HttpStatus getStatus() {
    return status;
  }

  public String getCode() {
    return code;
  }
}
