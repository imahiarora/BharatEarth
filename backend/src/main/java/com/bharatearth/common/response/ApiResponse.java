package com.bharatearth.common.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;
import lombok.Getter;

/**
 * Uniform envelope wrapping every successful API response so frontend clients can rely on a
 * single shape ({@code data}, {@code timestamp}) regardless of endpoint.
 *
 * @param <T> the type of the payload being returned
 */
@Getter
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {

  private final T data;
  private final Instant timestamp;

  private ApiResponse(T data) {
    this.data = data;
    this.timestamp = Instant.now();
  }

  public static <T> ApiResponse<T> of(T data) {
    return new ApiResponse<>(data);
  }
}
