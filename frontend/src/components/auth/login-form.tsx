"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { fetchCurrentUser, loginUser } from "@/lib/auth";

interface FieldErrors {
  email?: string;
  password?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((user) => {
        if (active && user) {
          router.replace("/dashboard");
        }
      })
      .catch(() => {
        // Ignore network errors on passive session check
      });
    return () => {
      active = false;
    };
  }, [router]);

  const validateEmail = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed) return "Enter your email address.";
    if (!EMAIL_REGEX.test(trimmed)) {
      return "Enter an email address in the format you@example.com.";
    }
    return undefined;
  };

  const validatePassword = (value: string): string | undefined => {
    if (!value) return "Enter your password.";
    return undefined;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const nextErrors: FieldErrors = {
      email: validateEmail(email),
      password: validatePassword(password),
    };
    setFieldErrors(nextErrors);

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
      await loginUser({ email: email.trim(), password });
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
          htmlFor="login-email"
          className="mb-1.5 block text-[13.5px] font-semibold text-[var(--color-text-heading)]"
        >
          Email <span aria-hidden="true" className="text-[var(--color-brand-accent)]">*</span>
        </label>
        <input
          ref={emailRef}
          id="login-email"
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
          aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
          className="bp-input"
        />
        {fieldErrors.email && (
          <p
            id="login-email-error"
            className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[var(--color-error-text)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{fieldErrors.email}</span>
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="login-password"
          className="mb-1.5 block text-[13.5px] font-semibold text-[var(--color-text-heading)]"
        >
          Password <span aria-hidden="true" className="text-[var(--color-brand-accent)]">*</span>
        </label>
        <div className="relative">
          <input
            ref={passwordRef}
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            enterKeyHint="done"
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
            placeholder="Enter your password"
            aria-invalid={fieldErrors.password ? "true" : "false"}
            aria-describedby={
              fieldErrors.password ? "login-password-error" : undefined
            }
            className="bp-input pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-pressed={showPassword}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-describedby="login-password-toggle-hint"
            className="absolute inset-y-0 right-1.5 my-auto inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors duration-150 hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-cta-solid)]"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <span id="login-password-toggle-hint" className="visually-hidden">
            Warning: this will display your password on the screen.
          </span>
        </div>
        {fieldErrors.password && (
          <p
            id="login-password-error"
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
            <span>Logging in…</span>
          </>
        ) : (
          <>
            <span>Log in</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>

      <p className="border-t border-[var(--color-border-hairline)] pt-4 text-center text-[13.5px] text-[var(--color-text-secondary)]">
        New to Bragpage?{" "}
        <Link
          href="/signup"
          className="font-semibold text-[var(--color-cta-tint-text)] underline-offset-4 hover:underline"
        >
          Create a free account
        </Link>
      </p>
    </form>
  );
}
