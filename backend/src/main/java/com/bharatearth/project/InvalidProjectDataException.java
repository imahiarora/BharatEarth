package com.bharatearth.project;

import com.bharatearth.common.exception.ApiException;
import org.springframework.http.HttpStatus;

/** Thrown for cross-field project validation rules that {@code @Valid} alone can't express. */
public class InvalidProjectDataException extends ApiException {

  public InvalidProjectDataException(String message) {
    super(HttpStatus.BAD_REQUEST, "PROJECT_VALIDATION_FAILED", message);
  }
}
