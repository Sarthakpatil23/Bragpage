import React, { Suspense } from "react";
import type { Metadata } from "next";
import { DashboardProvider } from "@/components/dashboard/dashboard-provider";
import { WorkspaceShell } from "@/components/dashboard/workspace-shell";

export const metadata: Metadata = {
  title: "Workspace — Bragpage",
  description: "Manage your Bragpage portfolios and browse starter templates.",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardProvider>
      <Suspense fallback={null}>
        <WorkspaceShell>{children}</WorkspaceShell>
      </Suspense>
    </DashboardProvider>
  );
}
