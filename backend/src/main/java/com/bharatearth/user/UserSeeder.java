package com.bharatearth.user;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.io.InputStream;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Loads {@code data/users.json} (plaintext demo passwords, hashed here) into {@link UserStore} at startup. */
@Component
@Order(0)
public class UserSeeder implements ApplicationRunner {

  private record SeedUser(UUID id, String email, String password, String fullName, List<String> roles) {}

  private final UserStore userStore;
  private final PasswordEncoder passwordEncoder;
  private final ObjectMapper objectMapper;

  public UserSeeder(UserStore userStore, PasswordEncoder passwordEncoder, ObjectMapper objectMapper) {
    this.userStore = userStore;
    this.passwordEncoder = passwordEncoder;
    this.objectMapper = objectMapper;
  }

  @Override
  public void run(ApplicationArguments args) throws IOException {
    try (InputStream in = new ClassPathResource("data/users.json").getInputStream()) {
      List<SeedUser> seeds = objectMapper.readValue(in, new com.fasterxml.jackson.core.type.TypeReference<>() {});
      Instant now = Instant.now();
      for (SeedUser seed : seeds) {
        Set<RoleName> roles = seed.roles().stream().map(RoleName::valueOf).collect(Collectors.toSet());
        User user =
            User.builder()
                .id(seed.id())
                .email(seed.email().toLowerCase())
                .passwordHash(passwordEncoder.encode(seed.password()))
                .fullName(seed.fullName())
                .enabled(true)
                .roles(roles)
                .createdAt(now)
                .updatedAt(now)
                .build();
        userStore.save(user);
      }
    }
  }
}
