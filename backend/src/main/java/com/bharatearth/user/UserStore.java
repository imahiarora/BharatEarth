package com.bharatearth.user;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/** In-memory account store. Replaces the old {@code UserRepository extends JpaRepository}. */
@Component
public class UserStore {

  private final Map<UUID, User> byId = new ConcurrentHashMap<>();

  public List<User> findAll() {
    return List.copyOf(byId.values());
  }

  public Optional<User> findById(UUID id) {
    return Optional.ofNullable(byId.get(id));
  }

  public Optional<User> findByEmailIgnoreCase(String email) {
    return byId.values().stream().filter(u -> u.getEmail().equalsIgnoreCase(email)).findFirst();
  }

  public boolean existsByEmailIgnoreCase(String email) {
    return findByEmailIgnoreCase(email).isPresent();
  }

  public User save(User user) {
    Instant now = Instant.now();
    if (user.getId() == null) {
      user.setId(UUID.randomUUID());
    }
    if (user.getCreatedAt() == null) {
      user.setCreatedAt(now);
    }
    user.setUpdatedAt(now);
    byId.put(user.getId(), user);
    return user;
  }
}
