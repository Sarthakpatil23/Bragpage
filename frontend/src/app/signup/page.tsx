import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create account — Bragpage",
  description: "Claim your Bragpage handle and start building your portfolio for free.",
};

export default function SignupPage() {
  return (
    <AuthShell
      title="Claim your Bragpage"
      subtitle="Create your free account and publish a clean portfolio in minutes."
      navPrompt="Already have an account?"
      navLinkLabel="Log in"
      navLinkHref="/login"
    >
      <Suspense fallback={null}>
        <SignupForm />
      </Suspense>
    </AuthShell>
  );
}
