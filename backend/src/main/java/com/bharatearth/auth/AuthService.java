package com.bharatearth.auth;

import java.util.UUID;

public interface AuthService {

  AuthResponse register(RegisterRequest request);

  AuthResponse login(LoginRequest request);

  void logout(String rawToken);

  UserSummaryResponse currentUser(UUID userId);
}
