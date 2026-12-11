import React from "react";
import { Calendar, Mail } from "lucide-react";
import { VinitSocialLink } from "@/templates/vinit-developer";

type IconProps = React.SVGProps<SVGSVGElement>;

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

export function MediumIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 1043.63 592.71" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M588.67,296.36c0,163.67-131.78,296.35-294.33,296.35S0,460,0,296.36,131.78,0,294.34,0,588.67,132.69,588.67,296.36" />
      <path d="M911.56,296.36c0,154.06-65.89,279-147.17,279s-147.17-124.94-147.17-279,65.88-279,147.16-279,147.17,124.9,147.17,279" />
      <path d="M1043.63,296.36c0,138-23.17,249.94-51.76,249.94s-51.75-111.91-51.75-249.94S963.29,46.42,991.87,46.42s51.76,111.9,51.76,249.94" />
    </svg>
  );
}

export function ProductHuntIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 26.245 26.256" aria-hidden="true" {...props}>
      <path
        d="M26.254 13.128c0 7.253-5.875 13.128-13.128 13.128S-.003 20.382-.003 13.128 5.872 0 13.125 0s13.128 5.875 13.128 13.128"
        fill="#DA552F"
      />
      <path
        d="M14.876 13.128h-3.72V9.2h3.72c1.083 0 1.97.886 1.97 1.97s-.886 1.97-1.97 1.97m0-6.564H8.53v13.128h2.626v-3.938h3.72c2.538 0 4.595-2.057 4.595-4.595s-2.057-4.595-4.595-4.595"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function SocialPlatformIcon({
  platform,
  className,
}: {
  platform: VinitSocialLink["platform"];
  className?: string;
}) {
  switch (platform) {
    case "github":
      return <GitHubIcon className={className ?? "h-[17px] w-[17px]"} />;
    case "x":
      return <XIcon className={className ?? "h-[15px] w-[15px]"} />;
    case "linkedin":
      return <LinkedInIcon className={className ?? "h-[17px] w-[17px]"} />;
    case "leetcode":
      return <LeetCodeIcon className={className ?? "h-[17px] w-[17px]"} />;
    case "producthunt":
      return <ProductHuntIcon className={className ?? "h-[17px] w-[17px]"} />;
    case "medium":
      return <MediumIcon className={className ?? "h-[12px] w-auto"} />;
    case "email":
      return <Mail className={className ?? "h-[17px] w-[17px]"} strokeWidth={1.8} />;
    case "calendar":
      return <Calendar className={className ?? "h-[17px] w-[17px]"} strokeWidth={1.8} />;
  }
}
