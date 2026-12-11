import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Log in — Bragpage",
  description: "Log in to your Bragpage account to edit and publish your portfolio.",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to edit your portfolio and manage your Bragpage link."
      navPrompt="New here?"
      navLinkLabel="Sign up"
      navLinkHref="/signup"
    >
      <LoginForm />
    </AuthShell>
  );
}
