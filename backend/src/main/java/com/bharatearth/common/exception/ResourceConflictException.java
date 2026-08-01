package com.bharatearth.common.exception;

import org.springframework.http.HttpStatus;

/** Thrown when a request conflicts with the current state of a resource (e.g. duplicate unique key). */
public class ResourceConflictException extends ApiException {

  public ResourceConflictException(String message) {
    super(HttpStatus.CONFLICT, "RESOURCE_CONFLICT", message);
  }
}
