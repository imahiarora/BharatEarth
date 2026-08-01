package com.bharatearth.auth;

import com.bharatearth.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Registration, login, logout and session introspection. */
@RestController
@RequestMapping("/auth")
@Tag(name = "Auth", description = "Registration, login and session management")
public class AuthController {

  private static final String BEARER_PREFIX = "Bearer ";

  private final AuthService authService;

  public AuthController(AuthService authService) {
    this.authService = authService;
  }

  @PostMapping("/register")
  @ResponseStatus(HttpStatus.CREATED)
  @Operation(summary = "Create a new account", description = "New accounts are granted the VIEWER role by default.")
  public ApiResponse<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
    return ApiResponse.of(authService.register(request));
  }

  @PostMapping("/login")
  @Operation(summary = "Exchange credentials for a JWT access token")
  public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
    return ApiResponse.of(authService.login(request));
  }

  @PostMapping("/logout")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @SecurityRequirement(name = "bearerAuth")
  @Operation(summary = "Revoke the current access token")
  public void logout(HttpServletRequest request) {
    String header = request.getHeader("Authorization");
    if (header != null && header.startsWith(BEARER_PREFIX)) {
      authService.logout(header.substring(BEARER_PREFIX.length()));
    }
  }

  @GetMapping("/session")
  @SecurityRequirement(name = "bearerAuth")
  @Operation(summary = "Get the currently authenticated user")
  public ApiResponse<UserSummaryResponse> session(@AuthenticationPrincipal UUID userId) {
    return ApiResponse.of(authService.currentUser(userId));
  }
}
