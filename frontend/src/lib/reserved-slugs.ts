export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "app",
  "auth",
  "dashboard",
  "docs",
  "editor",
  "health",
  "login",
  "logout",
  "pricing",
  "register",
  "settings",
  "signup",
  "static",
  "templates",
  "www",
]);

const SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])?$/;

export function isValidUsername(slug: string): boolean {
  const normalized = slug.trim().toLowerCase();
  if (RESERVED_SLUGS.has(normalized)) {
    return false;
  }
  return SLUG_REGEX.test(normalized);
}
