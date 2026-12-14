import React, { Suspense } from "react";
import { MyPortfoliosView } from "@/components/dashboard/my-portfolios-view";

export const instant = false;

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <MyPortfoliosView />
    </Suspense>
  );
}
