/**
 * Mirrors `com.bharatearth.user.RoleName`.
 */
export type RoleName = "ADMIN" | "ANALYST" | "VIEWER";

/**
 * Mirrors `com.bharatearth.auth.UserSummaryResponse`.
 */
export interface UserSummary {
  id: string;
  email: string;
  fullName: string;
  roles: RoleName[];
}

/**
 * Mirrors `com.bharatearth.auth.AuthResponse`. Returned by both
 * `POST /api/v1/auth/register` and `POST /api/v1/auth/login`.
 */
export interface AuthPayload {
  accessToken: string;
  tokenType: "Bearer";
  expiresInSeconds: number;
  user: UserSummary;
}

/**
 * Mirrors `com.bharatearth.auth.RegisterRequest`. New accounts are granted the
 * VIEWER role by default — there is no `roles` field on this request.
 */
export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
}

/**
 * Mirrors `com.bharatearth.auth.LoginRequest`.
 */
export interface LoginInput {
  email: string;
  password: string;
}
