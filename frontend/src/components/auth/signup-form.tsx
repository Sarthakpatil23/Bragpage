"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { ApiError } from "@/lib/api";
import {
  checkUsernameAvailability,
  fetchCurrentUser,
  signupUser,
} from "@/lib/auth";
import { RESERVED_SLUGS, isValidUsername } from "@/lib/reserved-slugs";

interface FieldErrors {
  username?: string;
  email?: string;
  password?: string;
}

interface RemoteHandleCheck {
  username: string;
  available: boolean;
  reason?: string;
}

type HandleStatus =
  | { state: "idle" }
  | { state: "checking" }
  | { state: "available"; username: string }
  | { state: "unavailable"; reason: string };

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialUsername = (searchParams.get("username") ?? "")
    .trim()
    .toLowerCase();

  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState(initialUsername);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [remoteCheck, setRemoteCheck] = useState<RemoteHandleCheck | null>(null);

  const usernameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const normalizedUsername = username.trim().toLowerCase();
  const isUsernameFormatValid =
    normalizedUsername.length > 0 &&
    !RESERVED_SLUGS.has(normalizedUsername) &&
    isValidUsername(normalizedUsername);

  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((user) => {
        if (active && user) {
          router.replace("/dashboard");
        }
      })
      .catch(() => {
        // Ignore passive check errors
      });
    return () => {
      active = false;
    };
  }, [router]);

  // Debounced live username availability check against Neon Postgres
  useEffect(() => {
    if (!isUsernameFormatValid) return;

    let cancelled = false;
    const target = normalizedUsername;
    const timer = setTimeout(async () => {
      try {
        const res = await checkUsernameAvailability(target);
        if (cancelled) return;
        setRemoteCheck({
          username: target,
          available: res.available,
          reason: res.reason ?? undefined,
        });
      } catch {
        // Offline/network fallback — don't block the user
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isUsernameFormatValid, normalizedUsername]);

  const handleStatus: HandleStatus = (() => {
    if (!normalizedUsername) return { state: "idle" };
    if (RESERVED_SLUGS.has(normalizedUsername)) {
      return {
        state: "unavailable",
        reason: `"${normalizedUsername}" is a reserved platform route.`,
      };
    }
    if (!isValidUsername(normalizedUsername)) return { state: "idle" };
    if (remoteCheck && remoteCheck.username === normalizedUsername) {
      return remoteCheck.available
        ? { state: "available", username: normalizedUsername }
        : {
            state: "unavailable",
            reason: remoteCheck.reason ?? "That handle is already taken.",
          };
    }
    return { state: "checking" };
  })();

  const validateUsername = (value: string): string | undefined => {
    const normalized = value.trim().toLowerCase();
    if (!normalized) return "Choose a Bragpage handle.";
    if (RESERVED_SLUGS.has(normalized)) {
      return `"${normalized}" is a reserved Bragpage route.`;
    }
    if (!isValidUsername(normalized)) {
      return "Use 3–40 lowercase letters, numbers, or hyphens (no leading or trailing hyphen).";
    }
    if (handleStatus.state === "unavailable") {
      return handleStatus.reason;
    }
    return undefined;
  };

  const validateEmail = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed) return "Enter your email address.";
    if (!EMAIL_REGEX.test(trimmed)) {
      return "Enter an email address in the format you@example.com.";
    }
    return undefined;
  };

  const validatePassword = (value: string): string | undefined => {
    if (!value) return "Create a password.";
    if (value.length < 8) {
      return "Password must be at least 8 characters long.";
    }
    return undefined;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const nextErrors: FieldErrors = {
      username: validateUsername(username),
      email: validateEmail(email),
      password: validatePassword(password),
    };
    setFieldErrors(nextErrors);

    if (nextErrors.username) {
      usernameRef.current?.focus();
      return;
    }
    if (nextErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.password) {
      passwordRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      await signupUser({
        email: email.trim(),
        username: username.trim().toLowerCase(),
        password,
        display_name: displayName.trim() || undefined,
      });
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.detail);
      } else {
        setServerError(
          "Could not reach the Bragpage server. Please check that the backend is running and try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const usernameDescribedBy = [
    "signup-username-hint",
    fieldErrors.username ? "signup-username-error" : null,
  ]
    .filter(Boolean)
    .join(" ");

  const passwordDescribedBy = [
    "signup-password-hint",
    fieldErrors.password ? "signup-password-error" : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="space-y-5">
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[10px] border border-[var(--color-error-border)]/40 bg-[var(--color-error-tint)] px-3.5 py-3 text-[13.5px] leading-[1.4] text-[var(--color-error-text)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="signup-name"
          className="mb-1.5 block text-[13.5px] font-semibold text-[var(--color-text-heading)]"
        >
          Full name{" "}
          <span className="font-normal text-[var(--color-text-muted)]">
            (optional)
          </span>
        </label>
        <input
          id="signup-name"
          name="name"
          type="text"
          autoComplete="name"
          enterKeyHint="next"
          maxLength={120}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Sarthak Patil"
          className="bp-input"
        />
      </div>

      <div>
        <label
          htmlFor="signup-username"
          className="block text-[13.5px] font-semibold text-[var(--color-text-heading)]"
        >
          Your Bragpage handle{" "}
          <span aria-hidden="true" className="text-[var(--color-brand-accent)]">
            *
          </span>
        </label>
        <span
          id="signup-username-hint"
          className="mt-0.5 mb-1.5 block text-[12.5px] text-[var(--color-text-muted)]"
        >
          3–40 lowercase letters, numbers, or hyphens.
        </span>

        <div
          className={`flex min-h-[44px] items-center rounded-[10px] border px-3 transition-colors duration-150 focus-within:border-[var(--color-cta-solid)] focus-within:ring-[3px] focus-within:ring-[var(--color-cta-solid)]/20 ${
            fieldErrors.username
              ? "border-[var(--color-error-border)] bg-[var(--color-error-tint)]"
              : "border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]"
          }`}
        >
          <span className="select-none text-[15px] font-medium text-[var(--color-text-muted)]">
            bragpage.dev/
          </span>
          <input
            ref={usernameRef}
            id="signup-username"
            name="username"
            type="text"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            maxLength={40}
            required
            value={username}
            onChange={(e) => {
              const cleaned = e.target.value.toLowerCase().replace(/\s+/g, "-");
              setUsername(cleaned);
              if (fieldErrors.username) {
                setFieldErrors((prev) => ({ ...prev, username: undefined }));
              }
            }}
            onBlur={() => {
              if (username.length > 0) {
                setFieldErrors((prev) => ({
                  ...prev,
                  username: validateUsername(username),
                }));
              }
            }}
            placeholder="yourname"
            aria-invalid={fieldErrors.username ? "true" : "false"}
            aria-describedby={usernameDescribedBy}
            className="w-full min-w-0 bg-transparent text-[16px] font-semibold text-[var(--color-text-heading)] outline-none placeholder:font-normal placeholder:text-[var(--color-text-muted)]/60"
          />
          {handleStatus.state === "checking" && (
            <Loader2
              className="ml-2 h-4 w-4 shrink-0 animate-spin text-[var(--color-text-muted)]"
              aria-hidden="true"
            />
          )}
          {handleStatus.state === "available" && !fieldErrors.username && (
            <CheckCircle2
              className="ml-2 h-4 w-4 shrink-0 text-[var(--color-success-text)]"
              aria-hidden="true"
            />
          )}
        </div>

        <div aria-live="polite" className="mt-1.5 min-h-[20px]">
          {fieldErrors.username ? (
            <p
              id="signup-username-error"
              className="flex items-center gap-1.5 text-[13px] text-[var(--color-error-text)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.username}</span>
            </p>
          ) : handleStatus.state === "available" ? (
            <p className="flex items-center gap-1.5 text-[13px] font-medium text-[var(--color-success-text)]">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>bragpage.dev/{handleStatus.username} is available</span>
            </p>
          ) : handleStatus.state === "unavailable" ? (
            <p className="flex items-center gap-1.5 text-[13px] text-[var(--color-error-text)]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{handleStatus.reason}</span>
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label
          htmlFor="signup-email"
          className="mb-1.5 block text-[13.5px] font-semibold text-[var(--color-text-heading)]"
        >
          Email{" "}
          <span aria-hidden="true" className="text-[var(--color-brand-accent)]">
            *
          </span>
        </label>
        <input
          ref={emailRef}
          id="signup-email"
          name="email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          required
          value={email}
          onChange={(e) => {
            const val = e.target.value;
            setEmail(val);
            if (fieldErrors.email && !validateEmail(val)) {
              setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }
          }}
          onBlur={() => {
            if (email.length > 0) {
              setFieldErrors((prev) => ({ ...prev, email: validateEmail(email) }));
            }
          }}
          placeholder="you@example.com"
          aria-invalid={fieldErrors.email ? "true" : "false"}
          aria-describedby={fieldErrors.email ? "signup-email-error" : undefined}
          className="bp-input"
        />
        {fieldErrors.email && (
          <p
            id="signup-email-error"
            className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[var(--color-error-text)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{fieldErrors.email}</span>
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="signup-password"
          className="block text-[13.5px] font-semibold text-[var(--color-text-heading)]"
        >
          Password{" "}
          <span aria-hidden="true" className="text-[var(--color-brand-accent)]">
            *
          </span>
        </label>
        <span
          id="signup-password-hint"
          className="mt-0.5 mb-1.5 block text-[12.5px] text-[var(--color-text-muted)]"
        >
          At least 8 characters.
        </span>

        <div className="relative">
          <input
            ref={passwordRef}
            id="signup-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            enterKeyHint="done"
            minLength={8}
            maxLength={128}
            required
            value={password}
            onChange={(e) => {
              const val = e.target.value;
              setPassword(val);
              if (fieldErrors.password && !validatePassword(val)) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            onBlur={() => {
              if (password.length > 0) {
                setFieldErrors((prev) => ({
                  ...prev,
                  password: validatePassword(password),
                }));
              }
            }}
            placeholder="Create a strong password"
            aria-invalid={fieldErrors.password ? "true" : "false"}
            aria-describedby={passwordDescribedBy}
            className="bp-input pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-pressed={showPassword}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-describedby="signup-password-toggle-hint"
            className="absolute inset-y-0 right-1.5 my-auto inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors duration-150 hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-cta-solid)]"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <span id="signup-password-toggle-hint" className="visually-hidden">
            Warning: this will display your password on the screen.
          </span>
        </div>
        {fieldErrors.password && (
          <p
            id="signup-password-error"
            className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[var(--color-error-text)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{fieldErrors.password}</span>
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="bp-btn-primary w-full"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Creating account…</span>
          </>
        ) : (
          <>
            <span>Create account</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>

      <p className="border-t border-[var(--color-border-hairline)] pt-4 text-center text-[13.5px] text-[var(--color-text-secondary)]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[var(--color-cta-tint-text)] underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
