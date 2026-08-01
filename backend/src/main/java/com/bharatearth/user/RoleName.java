package com.bharatearth.user;

/**
 * Platform roles. Kept as a fixed enum rather than a freeform admin-editable table — the role
 * set for a platform like this changes rarely and in step with code (new roles need new
 * authorization rules somewhere anyway), so a data-driven role table would add persistence and
 * migration overhead without real flexibility benefit at this stage.
 */
public enum RoleName {
  /** Full read/write access, including region and twin-data management. */
  ADMIN,
  /** Can operate simulations and view all data, but cannot manage reference data. */
  ANALYST,
  /** Read-only access. Default role for newly registered users. */
  VIEWER
}
