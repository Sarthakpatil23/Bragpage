"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { CanvasEditor } from "@/components/editor/canvas-editor";
import { StudioEditorV2 } from "@/components/editor/v2/studio-editor-v2";
import { fetchCurrentUser, type AuthUser } from "@/lib/auth";
import { getPortfolio, type PortfolioDetail } from "@/lib/portfolios";
import {
  PortfolioDocumentSchema,
  isV2Document,
  normalizePortfolioLayout,
  type PortfolioDocument,
} from "@/types/portfolio";

type ResolvedEditor =
  | { kind: "loading" }
  | { kind: "v1" }
  | {
      kind: "v2";
      portfolio: PortfolioDetail;
      document: PortfolioDocument;
      user: AuthUser;
    };

export function EditorRouter({ portfolioId }: { portfolioId: string }) {
  const router = useRouter();
  const [resolved, setResolved] = useState<ResolvedEditor>(() =>
    portfolioId === "preview" ? { kind: "v1" } : { kind: "loading" }
  );

  useEffect(() => {
    if (portfolioId === "preview") {
      return;
    }

    let active = true;
    (async () => {
      try {
        const currentUser = await fetchCurrentUser();
        if (!active) return;
        if (!currentUser) {
          router.replace("/login");
          return;
        }

        try {
          const detail = await getPortfolio(portfolioId);
          if (!active) return;

          if (isV2Document(detail.draft_content)) {
            const parsed = PortfolioDocumentSchema.safeParse(
              detail.draft_content
            );
            const normalizedDoc: PortfolioDocument = parsed.success
              ? {
                  ...parsed.data,
                  layout: normalizePortfolioLayout(parsed.data.layout),
                }
              : {
                  schemaVersion: 2,
                  meta: {
                    title: detail.title,
                    description: "",
                  },
                  theme: {
                    preset: detail.theme_preset,
                    mode: detail.theme_mode,
                    accentColor: detail.accent_color,
                    fontFamily: "inter",
                  },
                  layout: normalizePortfolioLayout(null),
                  sections: [],
                };

            setResolved({
              kind: "v2",
              portfolio: detail,
              document: normalizedDoc,
              user: currentUser,
            });
            return;
          }

          setResolved({ kind: "v1" });
        } catch {
          if (active) setResolved({ kind: "v1" });
        }
      } catch {
        if (active) router.replace("/login");
      }
    })();

    return () => {
      active = false;
    };
  }, [portfolioId, router]);

  if (portfolioId === "preview") {
    return <CanvasEditor portfolioId={portfolioId} />;
  }

  if (resolved.kind === "loading") {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--ed-canvas-bg)] text-[var(--color-text-muted)]">
        <div className="flex items-center gap-2.5 text-[14px] font-medium">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Opening Studio…</span>
        </div>
      </div>
    );
  }

  if (resolved.kind === "v2") {
    return (
      <StudioEditorV2
        initialPortfolio={resolved.portfolio}
        initialDocument={resolved.document}
        user={resolved.user}
      />
    );
  }

  return <CanvasEditor portfolioId={portfolioId} />;
}
