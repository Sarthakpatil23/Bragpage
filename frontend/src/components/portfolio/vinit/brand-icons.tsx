import React from "react";
import type { VinitSocialPlatform } from "@/templates/vinit-developer";

type IconProps = React.SVGProps<SVGSVGElement>;

export interface SocialPlatformMeta {
  value: VinitSocialPlatform;
  label: string;
  placeholder: string;
  lightSrc: string;
  darkSrc: string;
}

/**
 * Curated catalog of 36 pixel-accurate official full-color social & app SVGs
 * (verbatim SVGL & Devicon originals with dedicated light/dark variants).
 */
export const SOCIAL_PLATFORMS: readonly SocialPlatformMeta[] = [
  {
    "value": "github",
    "label": "GitHub",
    "placeholder": "https://github.com/yourhandle",
    "lightSrc": "/icons/social/github.svg",
    "darkSrc": "/icons/social/github-dark.svg"
  },
  {
    "value": "x",
    "label": "X / Twitter",
    "placeholder": "https://x.com/yourhandle",
    "lightSrc": "/icons/social/x.svg",
    "darkSrc": "/icons/social/x-dark.svg"
  },
  {
    "value": "linkedin",
    "label": "LinkedIn",
    "placeholder": "https://linkedin.com/in/yourhandle",
    "lightSrc": "/icons/social/linkedin.svg",
    "darkSrc": "/icons/social/linkedin.svg"
  },
  {
    "value": "email",
    "label": "Email",
    "placeholder": "mailto:you@example.com",
    "lightSrc": "/icons/social/email.svg",
    "darkSrc": "/icons/social/email-dark.svg"
  },
  {
    "value": "gmail",
    "label": "Gmail",
    "placeholder": "mailto:you@gmail.com",
    "lightSrc": "/icons/social/gmail.svg",
    "darkSrc": "/icons/social/gmail.svg"
  },
  {
    "value": "website",
    "label": "Website",
    "placeholder": "https://yourdomain.com",
    "lightSrc": "/icons/social/website.svg",
    "darkSrc": "/icons/social/website-dark.svg"
  },
  {
    "value": "calendar",
    "label": "Cal.com",
    "placeholder": "https://cal.com/yourhandle",
    "lightSrc": "/icons/social/calendar.svg",
    "darkSrc": "/icons/social/calendar-dark.svg"
  },
  {
    "value": "calendly",
    "label": "Calendly",
    "placeholder": "https://calendly.com/yourhandle",
    "lightSrc": "/icons/social/calendly.svg",
    "darkSrc": "/icons/social/calendly.svg"
  },
  {
    "value": "slack",
    "label": "Slack",
    "placeholder": "https://yourworkspace.slack.com",
    "lightSrc": "/icons/social/slack.svg",
    "darkSrc": "/icons/social/slack.svg"
  },
  {
    "value": "discord",
    "label": "Discord",
    "placeholder": "https://discord.gg/yourserver",
    "lightSrc": "/icons/social/discord.svg",
    "darkSrc": "/icons/social/discord.svg"
  },
  {
    "value": "telegram",
    "label": "Telegram",
    "placeholder": "https://t.me/yourhandle",
    "lightSrc": "/icons/social/telegram.svg",
    "darkSrc": "/icons/social/telegram.svg"
  },
  {
    "value": "whatsapp",
    "label": "WhatsApp",
    "placeholder": "https://wa.me/1234567890",
    "lightSrc": "/icons/social/whatsapp.svg",
    "darkSrc": "/icons/social/whatsapp.svg"
  },
  {
    "value": "leetcode",
    "label": "LeetCode",
    "placeholder": "https://leetcode.com/u/yourhandle",
    "lightSrc": "/icons/social/leetcode.svg",
    "darkSrc": "/icons/social/leetcode-dark.svg"
  },
  {
    "value": "codeforces",
    "label": "Codeforces",
    "placeholder": "https://codeforces.com/profile/handle",
    "lightSrc": "/icons/social/codeforces.svg",
    "darkSrc": "/icons/social/codeforces.svg"
  },
  {
    "value": "hackerrank",
    "label": "HackerRank",
    "placeholder": "https://hackerrank.com/profile/handle",
    "lightSrc": "/icons/social/hackerrank.svg",
    "darkSrc": "/icons/social/hackerrank.svg"
  },
  {
    "value": "kaggle",
    "label": "Kaggle",
    "placeholder": "https://kaggle.com/yourhandle",
    "lightSrc": "/icons/social/kaggle.svg",
    "darkSrc": "/icons/social/kaggle.svg"
  },
  {
    "value": "stackoverflow",
    "label": "Stack Overflow",
    "placeholder": "https://stackoverflow.com/users/id",
    "lightSrc": "/icons/social/stackoverflow.svg",
    "darkSrc": "/icons/social/stackoverflow.svg"
  },
  {
    "value": "gitlab",
    "label": "GitLab",
    "placeholder": "https://gitlab.com/yourhandle",
    "lightSrc": "/icons/social/gitlab.svg",
    "darkSrc": "/icons/social/gitlab.svg"
  },
  {
    "value": "codepen",
    "label": "CodePen",
    "placeholder": "https://codepen.io/yourhandle",
    "lightSrc": "/icons/social/codepen.svg",
    "darkSrc": "/icons/social/codepen-dark.svg"
  },
  {
    "value": "peerlist",
    "label": "Peerlist",
    "placeholder": "https://peerlist.io/yourhandle",
    "lightSrc": "/icons/social/peerlist.svg",
    "darkSrc": "/icons/social/peerlist.svg"
  },
  {
    "value": "medium",
    "label": "Medium",
    "placeholder": "https://medium.com/@yourhandle",
    "lightSrc": "/icons/social/medium.svg",
    "darkSrc": "/icons/social/medium-dark.svg"
  },
  {
    "value": "devto",
    "label": "Dev.to",
    "placeholder": "https://dev.to/yourhandle",
    "lightSrc": "/icons/social/devto.svg",
    "darkSrc": "/icons/social/devto-dark.svg"
  },
  {
    "value": "hashnode",
    "label": "Hashnode",
    "placeholder": "https://hashnode.com/@yourhandle",
    "lightSrc": "/icons/social/hashnode.svg",
    "darkSrc": "/icons/social/hashnode.svg"
  },
  {
    "value": "substack",
    "label": "Substack",
    "placeholder": "https://yourhandle.substack.com",
    "lightSrc": "/icons/social/substack.svg",
    "darkSrc": "/icons/social/substack.svg"
  },
  {
    "value": "producthunt",
    "label": "Product Hunt",
    "placeholder": "https://producthunt.com/@yourhandle",
    "lightSrc": "/icons/social/producthunt.svg",
    "darkSrc": "/icons/social/producthunt.svg"
  },
  {
    "value": "notion",
    "label": "Notion",
    "placeholder": "https://notion.so/yourpage",
    "lightSrc": "/icons/social/notion.svg",
    "darkSrc": "/icons/social/notion.svg"
  },
  {
    "value": "figma",
    "label": "Figma",
    "placeholder": "https://figma.com/@yourhandle",
    "lightSrc": "/icons/social/figma.svg",
    "darkSrc": "/icons/social/figma.svg"
  },
  {
    "value": "dribbble",
    "label": "Dribbble",
    "placeholder": "https://dribbble.com/yourhandle",
    "lightSrc": "/icons/social/dribbble.svg",
    "darkSrc": "/icons/social/dribbble.svg"
  },
  {
    "value": "behance",
    "label": "Behance",
    "placeholder": "https://behance.net/yourhandle",
    "lightSrc": "/icons/social/behance.svg",
    "darkSrc": "/icons/social/behance.svg"
  },
  {
    "value": "youtube",
    "label": "YouTube",
    "placeholder": "https://youtube.com/@yourhandle",
    "lightSrc": "/icons/social/youtube.svg",
    "darkSrc": "/icons/social/youtube.svg"
  },
  {
    "value": "instagram",
    "label": "Instagram",
    "placeholder": "https://instagram.com/yourhandle",
    "lightSrc": "/icons/social/instagram.svg",
    "darkSrc": "/icons/social/instagram.svg"
  },
  {
    "value": "threads",
    "label": "Threads",
    "placeholder": "https://threads.net/@yourhandle",
    "lightSrc": "/icons/social/threads.svg",
    "darkSrc": "/icons/social/threads-dark.svg"
  },
  {
    "value": "bluesky",
    "label": "Bluesky",
    "placeholder": "https://bsky.app/profile/handle",
    "lightSrc": "/icons/social/bluesky.svg",
    "darkSrc": "/icons/social/bluesky.svg"
  },
  {
    "value": "reddit",
    "label": "Reddit",
    "placeholder": "https://reddit.com/u/yourhandle",
    "lightSrc": "/icons/social/reddit.svg",
    "darkSrc": "/icons/social/reddit.svg"
  },
  {
    "value": "twitch",
    "label": "Twitch",
    "placeholder": "https://twitch.tv/yourhandle",
    "lightSrc": "/icons/social/twitch.svg",
    "darkSrc": "/icons/social/twitch.svg"
  },
  {
    "value": "buymeacoffee",
    "label": "Buy Me a Coffee",
    "placeholder": "https://buymeacoffee.com/yourhandle",
    "lightSrc": "/icons/social/buymeacoffee.svg",
    "darkSrc": "/icons/social/buymeacoffee.svg"
  }
];

const SOCIAL_BY_ID: Record<string, SocialPlatformMeta> = Object.fromEntries(
  SOCIAL_PLATFORMS.map((p) => [p.value, p])
);

export function GitHubIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 512 512" fill="currentColor" aria-hidden="true" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M256 6.3C114.6 6.3 0 120.9 0 262.3c0 113.3 73.3 209 175 242.9 12.8 2.2 17.6-5.4 17.6-12.2 0-6.1-.3-26.2-.3-47.7-64.3 11.8-81-15.7-86.1-30.1-2.9-7.4-15.4-30.1-26.2-36.2-9-4.8-21.8-16.6-.3-17 20.2-.3 34.6 18.6 39.4 26.2 23 38.7 59.8 27.8 74.6 21.1 2.2-16.6 9-27.8 16.3-34.2-57-6.4-116.5-28.5-116.5-126.4 0-27.8 9.9-50.9 26.2-68.8-2.6-6.4-11.5-32.6 2.6-67.8 0 0 21.4-6.7 70.4 26.2 20.5-5.8 42.2-8.6 64-8.6s43.5 2.9 64 8.6c49-33.3 70.4-26.2 70.4-26.2 14.1 35.2 5.1 61.4 2.6 67.8 16.3 17.9 26.2 40.6 26.2 68.8 0 98.2-59.8 120-116.8 126.4 9.3 8 17.3 23.4 17.3 47.4 0 34.2-.3 61.8-.3 70.4 0 6.7 4.8 14.7 17.6 12.2C438.7 471.3 512 375.3 512 262.3c0-141.4-114.6-256-256-256"
      />
    </svg>
  );
}

export function XIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z" />
    </svg>
  );
}

export function LinkedInIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 512 512" aria-hidden="true" {...props}>
      <path
        d="M56.9 512h398.2c31.4 0 56.9-25.5 56.9-56.9V56.9C512 25.5 486.5 0 455.1 0H56.9C25.5 0 0 25.5 0 56.9v398.2C0 486.5 25.5 512 56.9 512"
        fill="#007ebb"
      />
      <path
        d="M440.9 440.9h-76V311.5c0-35.5-13.5-55.3-41.6-55.3-30.5 0-46.5 20.6-46.5 55.3v129.4h-73.2V194.4h73.2v33.2s22-40.7 74.3-40.7 89.7 31.9 89.7 98v156zM116.3 162.1c-24.9 0-45.2-20.4-45.2-45.5s20.2-45.5 45.2-45.5 45.1 20.4 45.1 45.5-20.2 45.5-45.1 45.5M78.5 440.9h76.4V194.4H78.5z"
        fill="#ffffff"
      />
    </svg>
  );
}

export function LeetCodeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 94 110.92" fill="none" aria-hidden="true" {...props}>
      <path
        d="M67.507 83.066c2.494-2.49 6.53-2.483 9.016.015 2.485 2.498 2.479 6.542-.015 9.032l-11.073 11.057c-10.216 10.201-26.875 10.349-37.263.344-.06-.058-4.686-4.594-19.945-19.557C-1.925 74.003-2.936 58.075 6.617 47.846L24.429 28.775c9.481-10.153 26.958-11.263 37.799-2.496l16.177 13.083c2.74 2.216 3.168 6.236.956 8.981-2.212 2.744-6.226 3.173-8.965.957L54.219 36.217c-5.67-4.585-15.587-3.955-20.479 1.284L15.928 56.573c-4.651 4.979-4.141 13.001 1.218 18.256 11.206 10.988 19.842 19.456 19.852 19.465 5.4 5.202 14.133 5.125 19.436-.17l11.073-11.058Z"
        fill="#FFA116"
      />
      <path
        d="M40.607 72.001c-3.521 0-6.375-2.859-6.375-6.386 0-3.527 2.854-6.386 6.375-6.386h47.018c3.521 0 6.375 2.859 6.375 6.386 0 3.527-2.854 6.386-6.375 6.386H40.607Z"
        fill="#B3B3B3"
      />
      <path
        d="M49.412 2.023C51.818-.552 55.852-.687 58.423 1.723c2.571 2.41 2.706 6.451.3 9.027L15.928 56.573c-4.65 4.979-4.141 13.001 1.218 18.256l19.763 19.38c2.517 2.467 2.56 6.51.097 9.031-2.463 2.52-6.5 2.564-9.016.096L8.227 83.957C-1.925 74.002-2.936 58.074 6.618 47.846L49.412 2.023Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SocialPlatformIcon({
  platform,
  isDark,
  className,
}: {
  platform: VinitSocialPlatform;
  isDark?: boolean;
  className?: string;
}) {
  const meta = SOCIAL_BY_ID[platform] ?? SOCIAL_BY_ID["website"];
  const sizeCls =
    className ?? (platform === "x" ? "h-[15px] w-[15px]" : "h-[18px] w-[18px]");

  if (typeof isDark === "boolean") {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={isDark ? meta.darkSrc : meta.lightSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`shrink-0 object-contain ${sizeCls}`}
      />
    );
  }

  if (meta.lightSrc === meta.darkSrc) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={meta.lightSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`shrink-0 object-contain ${sizeCls}`}
      />
    );
  }

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={meta.lightSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`bp-logo-light shrink-0 object-contain ${sizeCls}`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={meta.darkSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`bp-logo-dark shrink-0 object-contain ${sizeCls}`}
      />
    </>
  );
}
