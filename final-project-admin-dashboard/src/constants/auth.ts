export const AUTH_PROVIDERS = {
  CREDENTIALS_LOGIN: "credential-login",
  CREDENTIALS_REGISTER: "credential-register",
} as const;

export const AUTH_PAGES = {
  LOGIN: "/login",
  REGISTER: "/register",
  ERROR: "/auth/error",
  HOME: "/",
} as const;

export type AuthProvider = (typeof AUTH_PROVIDERS)[keyof typeof AUTH_PROVIDERS];
export type AuthPage = (typeof AUTH_PAGES)[keyof typeof AUTH_PAGES];

export const TOKEN_COOKIE_NAME = "auth_token";
export const REFRESH_TOKEN_COOKIE_NAME = "refresh_token";
export const USER_DATA_COOKIE_NAME = "user_data";

export const AUTH_ROUTES = {
  LOGIN: "/login",
  REGISTER: "/auth/register",
  DASHBOARD: "/protected/dashboard",
  PROFILE: "/users/me",
};

export const ERROR_MESSAGES = {
  LOGIN_FAILED: "Login failed. Please check your credentials.",
  REGISTER_FAILED: "Registration failed. Please try again.",
  TOKEN_EXPIRED: "Session expired. Please log in again.",
};
