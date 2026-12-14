import type { Metadata } from "next";
import { TemplatesView } from "@/components/dashboard/templates-view";

export const instant = false;

export const metadata: Metadata = {
  title: "Templates — Bragpage",
  description: "Explore curated Bragpage portfolio templates.",
};

export default function DashboardTemplatesPage() {
  return <TemplatesView />;
}
