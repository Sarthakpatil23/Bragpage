import { ApiError, apiFetch } from "@/lib/api";

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export interface SignupPayload {
  email: string;
  username: string;
  password: string;
  display_name?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UsernameAvailability {
  username: string;
  available: boolean;
  reason: string | null;
}

export async function signupUser(payload: SignupPayload): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/api/v1/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function logoutUser(): Promise<void> {
  await apiFetch<{ status: string }>("/api/v1/auth/logout", {
    method: "POST",
  });
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    return await apiFetch<AuthUser>("/api/v1/auth/me", {
      method: "GET",
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

export async function checkUsernameAvailability(
  username: string
): Promise<UsernameAvailability> {
  const params = new URLSearchParams({ username });
  return apiFetch<UsernameAvailability>(
    `/api/v1/auth/check-username?${params.toString()}`,
    { method: "GET" }
  );
}
