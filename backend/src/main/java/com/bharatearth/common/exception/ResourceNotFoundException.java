package com.bharatearth.common.exception;

import org.springframework.http.HttpStatus;

/** Thrown when a requested resource does not exist. Translated to HTTP 404. */
public class ResourceNotFoundException extends ApiException {

  public ResourceNotFoundException(String resource, Object identifier) {
    super(
        HttpStatus.NOT_FOUND,
        "RESOURCE_NOT_FOUND",
        "%s with identifier '%s' was not found".formatted(resource, identifier));
  }
}
