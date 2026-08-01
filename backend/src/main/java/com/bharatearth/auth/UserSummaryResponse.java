package com.bharatearth.auth;

import com.bharatearth.user.RoleName;
import java.util.Set;
import java.util.UUID;

public record UserSummaryResponse(UUID id, String email, String fullName, Set<RoleName> roles) {}
