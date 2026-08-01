package com.bharatearth.auth;

import com.bharatearth.auth.exception.EmailAlreadyRegisteredException;
import com.bharatearth.auth.exception.InvalidCredentialsException;
import com.bharatearth.auth.token.JwtService;
import com.bharatearth.auth.token.TokenBlacklistService;
import com.bharatearth.common.exception.ResourceNotFoundException;
import com.bharatearth.user.RoleName;
import com.bharatearth.user.User;
import com.bharatearth.user.UserPrincipal;
import com.bharatearth.user.UserStore;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import java.util.Set;
import java.util.UUID;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthServiceImpl implements AuthService {

  private final UserStore userStore;
  private final PasswordEncoder passwordEncoder;
  private final AuthenticationManager authenticationManager;
  private final JwtService jwtService;
  private final TokenBlacklistService tokenBlacklistService;

  public AuthServiceImpl(
      UserStore userStore,
      PasswordEncoder passwordEncoder,
      AuthenticationManager authenticationManager,
      JwtService jwtService,
      TokenBlacklistService tokenBlacklistService) {
    this.userStore = userStore;
    this.passwordEncoder = passwordEncoder;
    this.authenticationManager = authenticationManager;
    this.jwtService = jwtService;
    this.tokenBlacklistService = tokenBlacklistService;
  }

  @Override
  public AuthResponse register(RegisterRequest request) {
    if (userStore.existsByEmailIgnoreCase(request.email())) {
      throw new EmailAlreadyRegisteredException(request.email());
    }

    User user =
        User.builder()
            .email(request.email().toLowerCase())
            .passwordHash(passwordEncoder.encode(request.password()))
            .fullName(request.fullName())
            .enabled(true)
            .roles(Set.of(RoleName.VIEWER))
            .build();

    User saved = userStore.save(user);
    UserPrincipal principal = new UserPrincipal(saved);
    return issueTokenFor(principal);
  }

  @Override
  public AuthResponse login(LoginRequest request) {
    try {
      var authentication =
          authenticationManager.authenticate(
              new UsernamePasswordAuthenticationToken(request.email().toLowerCase(), request.password()));
      UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
      return issueTokenFor(principal);
    } catch (BadCredentialsException | DisabledException ex) {
      throw new InvalidCredentialsException();
    }
  }

  @Override
  public void logout(String rawToken) {
    try {
      Claims claims = jwtService.parseClaims(rawToken);
      tokenBlacklistService.revoke(jwtService.extractJti(claims), jwtService.extractExpiration(claims));
    } catch (JwtException | IllegalArgumentException ex) {
      // Token was already invalid/expired — logging out of a dead token is a no-op, not an error.
    }
  }

  @Override
  public UserSummaryResponse currentUser(UUID userId) {
    User user = userStore.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User", userId));
    return toSummary(user);
  }

  private AuthResponse issueTokenFor(UserPrincipal principal) {
    String token = jwtService.generateToken(principal);
    UserSummaryResponse summary =
        new UserSummaryResponse(principal.getId(), principal.getUsername(), principal.getFullName(), principal.getRoles());
    return AuthResponse.bearer(token, jwtService.getExpirationSeconds(), summary);
  }

  private UserSummaryResponse toSummary(User user) {
    return new UserSummaryResponse(user.getId(), user.getEmail(), user.getFullName(), user.getRoles());
  }
}
