import React from "react";
import type { Metadata } from "next";
import { BuildFromScratchView } from "@/components/dashboard/build-from-scratch-view";

export const metadata: Metadata = {
  title: "Build from Scratch — Bragpage",
  description:
    "Select your portfolio sections and pick a single-column architecture to customize in Bragpage Studio.",
};

export default function BuildFromScratchPage() {
  return <BuildFromScratchView />;
}
