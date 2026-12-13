import type { VinitSocialLink } from "@/templates/vinit-developer";

export type EditableLinkTarget =
  | { kind: "nav"; index: number; label: string; href: string }
  | {
      kind: "hero-social";
      index: number;
      platform: VinitSocialLink["platform"];
      label: string;
      href: string;
    }
  | { kind: "hero-social-add" }
  | {
      kind: "footer-social";
      index: number;
      platform: VinitSocialLink["platform"];
      label: string;
      href: string;
    }
  | { kind: "footer-social-add" }
  | { kind: "project-live"; projectId: string; href: string }
  | { kind: "project-repo"; projectId: string; href: string; stars?: number }
  | { kind: "project-badge"; projectId: string; badge: string }
  | { kind: "blog-link"; blogId: string; href: string; title: string }
  | {
      kind: "achievement-cert";
      achievementId: string;
      href: string;
      title: string;
    }
  | {
      kind: "contact-channel";
      channel: "email" | "calHref" | "xHref" | "linkedinHref";
      value: string;
    };

export type EditableImageTarget =
  | { kind: "hero-avatar"; url?: string; initials: string }
  | {
      kind: "project-cover";
      projectId: string;
      url?: string;
      accentFrom: string;
      accentTo: string;
      title: string;
    };

export interface ActivityConnectRequest {
  platform: "github" | "leetcode";
  profile: string;
  syncSocialLink?: boolean;
}

export interface VinitCanvasEditorBridge {
  onEditLink?: (target: EditableLinkTarget, anchorEl: HTMLElement) => void;
  onEditImage?: (target: EditableImageTarget, anchorEl: HTMLElement) => void;
  onConnectActivity?: (
    req: ActivityConnectRequest
  ) => Promise<{ ok: boolean; error?: string }>;
  onManageActivity?: (
    platform: "github" | "leetcode",
    anchorEl: HTMLElement
  ) => void;
}
