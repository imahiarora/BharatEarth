package com.bharatearth.auth.exception;

import com.bharatearth.common.exception.ApiException;
import org.springframework.http.HttpStatus;

/**
 * Thrown for any login failure. Deliberately generic ("invalid email or password") regardless of
 * whether the email exists or the password is wrong, so responses don't leak which accounts are
 * registered.
 */
public class InvalidCredentialsException extends ApiException {

  public InvalidCredentialsException() {
    super(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid email or password");
  }
}
