package com.bharatearth.auth.exception;

import com.bharatearth.common.exception.ApiException;
import org.springframework.http.HttpStatus;

public class EmailAlreadyRegisteredException extends ApiException {

  public EmailAlreadyRegisteredException(String email) {
    super(HttpStatus.CONFLICT, "EMAIL_ALREADY_REGISTERED", "An account with email '%s' already exists".formatted(email));
  }
}
