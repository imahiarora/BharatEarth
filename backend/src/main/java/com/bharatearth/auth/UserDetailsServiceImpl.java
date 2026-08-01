package com.bharatearth.auth;

import com.bharatearth.user.UserPrincipal;
import com.bharatearth.user.UserStore;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/** Loads a {@link UserPrincipal} by email for Spring Security's {@code DaoAuthenticationProvider}. */
@Service
public class UserDetailsServiceImpl implements UserDetailsService {

  private final UserStore userStore;

  public UserDetailsServiceImpl(UserStore userStore) {
    this.userStore = userStore;
  }

  @Override
  public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
    return userStore
        .findByEmailIgnoreCase(email)
        .map(UserPrincipal::new)
        .orElseThrow(() -> new UsernameNotFoundException("No account found for email '%s'".formatted(email)));
  }
}
