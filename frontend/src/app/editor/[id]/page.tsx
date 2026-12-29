import React, { Suspense } from "react";
import type { Metadata } from "next";
import { EditorRouter } from "@/components/editor/editor-router";

export const metadata: Metadata = {
  title: "Canvas Editor — Bragpage",
  description: "Inspect and lay out your Bragpage portfolio on the visual canvas.",
};

async function EditorContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditorRouter portfolioId={id} />;
}

export default function EditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[var(--ed-canvas-bg)] text-[14px] text-[var(--color-text-muted)]">
          Opening canvas…
        </div>
      }
    >
      <EditorContent params={params} />
    </Suspense>
  );
}
