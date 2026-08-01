package com.bharatearth.common.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;
import java.util.List;
import lombok.Builder;
import lombok.Getter;

/**
 * Uniform envelope wrapping every error response. Mirrors the shape expected by the frontend's
 * {@code ApiError} client-side class ({@code status}, {@code message}, {@code code}).
 */
@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiErrorResponse {

  private final int status;
  private final String code;
  private final String message;
  private final String path;
  private final Instant timestamp;
  private final List<FieldViolation> details;

  @Getter
  @Builder
  public static class FieldViolation {
    private final String field;
    private final String message;
  }
}
