package com.bharatearth.user;

import java.util.Collection;
import java.util.Set;
import java.util.UUID;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

/**
 * Adapts a {@link User} to the interface Spring Security's authentication machinery expects,
 * without polluting the domain object itself with framework concerns.
 */
public class UserPrincipal implements UserDetails {

  private final UUID id;
  private final String email;
  private final String fullName;
  private final String passwordHash;
  private final boolean enabled;
  private final Set<RoleName> roles;

  public UserPrincipal(User user) {
    this.id = user.getId();
    this.email = user.getEmail();
    this.fullName = user.getFullName();
    this.passwordHash = user.getPasswordHash();
    this.enabled = user.isEnabled();
    this.roles = user.getRoles();
  }

  public UUID getId() {
    return id;
  }

  public String getFullName() {
    return fullName;
  }

  public Set<RoleName> getRoles() {
    return roles;
  }

  @Override
  public Collection<? extends GrantedAuthority> getAuthorities() {
    return roles.stream().map(role -> new SimpleGrantedAuthority("ROLE_" + role.name())).toList();
  }

  @Override
  public String getPassword() {
    return passwordHash;
  }

  @Override
  public String getUsername() {
    return email;
  }

  @Override
  public boolean isAccountNonExpired() {
    return true;
  }

  @Override
  public boolean isAccountNonLocked() {
    return true;
  }

  @Override
  public boolean isCredentialsNonExpired() {
    return true;
  }

  @Override
  public boolean isEnabled() {
    return enabled;
  }
}
