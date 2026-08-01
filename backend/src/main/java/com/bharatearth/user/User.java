package com.bharatearth.user;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/** A platform account, held in memory. Passwords are always stored BCrypt-hashed — never in plaintext. */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString(exclude = "passwordHash")
public class User {

  @EqualsAndHashCode.Include private UUID id;

  private String email;

  private String passwordHash;

  private String fullName;

  @Builder.Default private boolean enabled = true;

  @Builder.Default private Set<RoleName> roles = new HashSet<>();

  private Instant createdAt;

  private Instant updatedAt;
}
