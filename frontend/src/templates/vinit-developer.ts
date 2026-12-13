export type VinitSocialPlatform =
  | "github"
  | "x"
  | "linkedin"
  | "email"
  | "gmail"
  | "website"
  | "calendar"
  | "calendly"
  | "slack"
  | "discord"
  | "telegram"
  | "whatsapp"
  | "leetcode"
  | "codeforces"
  | "hackerrank"
  | "kaggle"
  | "stackoverflow"
  | "gitlab"
  | "codepen"
  | "peerlist"
  | "medium"
  | "devto"
  | "hashnode"
  | "substack"
  | "producthunt"
  | "notion"
  | "figma"
  | "dribbble"
  | "behance"
  | "youtube"
  | "instagram"
  | "threads"
  | "bluesky"
  | "reddit"
  | "twitch"
  | "buymeacoffee";

export interface VinitSocialLink {
  platform: VinitSocialPlatform;
  label: string;
  href: string;
}

export interface VinitProject {
  id: string;
  title: string;
  description: string;
  repoHref: string;
  liveHref?: string;
  stars?: number;
  badge?: string;
  accentFrom: string;
  accentTo: string;
  imageSrc?: string;
  stack: string[];
}

export interface VinitBlog {
  id: string;
  title: string;
  description: string;
  readTime: string;
  href: string;
}

export interface VinitAchievement {
  id: string;
  award: string;
  title: string;
  location: string;
  year: string;
  highlight: string;
  description: string;
  certificateUrl?: string;
}

export type VinitSectionId =
  | "navbar"
  | "about"
  | "github"
  | "projects"
  | "blogs"
  | "achievements"
  | "tech-stack"
  | "contact"
  | "footer";

export const DEFAULT_SECTION_ORDER: VinitSectionId[] = [
  "navbar",
  "about",
  "github",
  "projects",
  "blogs",
  "achievements",
  "tech-stack",
  "contact",
  "footer",
];

const VALID_SECTION_IDS = new Set<string>(DEFAULT_SECTION_ORDER);

export function normalizeSectionOrder(raw?: unknown): VinitSectionId[] {
  const seen = new Set<VinitSectionId>();
  const result: VinitSectionId[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (
        typeof item === "string" &&
        VALID_SECTION_IDS.has(item) &&
        !seen.has(item as VinitSectionId)
      ) {
        const id = item as VinitSectionId;
        seen.add(id);
        result.push(id);
      }
    }
  }
  for (const id of DEFAULT_SECTION_ORDER) {
    if (!seen.has(id)) {
      result.push(id);
    }
  }
  return result;
}

export function normalizeHiddenSections(raw?: unknown): VinitSectionId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<VinitSectionId>();
  const result: VinitSectionId[] = [];
  for (const item of raw) {
    if (
      typeof item === "string" &&
      VALID_SECTION_IDS.has(item) &&
      !seen.has(item as VinitSectionId)
    ) {
      const id = item as VinitSectionId;
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

export interface ActivityDayCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface VinitActivityData {
  githubUsername?: string;
  githubUrl?: string;
  githubTotal: number;
  githubWeeks?: ActivityDayCell[][];
  githubSyncedAt?: string;
  leetcodeUsername?: string;
  leetcodeUrl?: string;
  leetcodeTotal: number;
  leetcodeWeeks?: ActivityDayCell[][];
  leetcodeSyncedAt?: string;
  yearLabel: string;
}

export interface VinitTemplateData {
  mode: "dark" | "light";
  sectionOrder: VinitSectionId[];
  hiddenSections: VinitSectionId[];
  navLinks: Array<{ label: string; href: string }>;
  hero: {
    greeting: string;
    firstName: string;
    fullName: string;
    avatarInitials: string;
    avatarUrl?: string;
    bioHtml: string;
    roles: string[];
    introPrefix: string;
    keywords: Array<{ word: string; color: string; icon: "rocket" | "sparkles" | "heart" }>;
    stackHighlight: string[];
    hirePrompt: string;
    hireCta: string;
    location: string;
    socials: VinitSocialLink[];
  };
  activity: VinitActivityData;
  projects: VinitProject[];
  blogs: VinitBlog[];
  achievements: VinitAchievement[];
  techStack: string[];
  contact: {
    email: string;
    calHref: string;
    xHref: string;
    linkedinHref: string;
  };
  footer: {
    creditName: string;
    location: string;
    visitorLabel: string;
    socials: VinitSocialLink[];
  };
}

export const VINIT_DEVELOPER_PRESET: VinitTemplateData = {
  mode: "dark",
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  hiddenSections: [],
  navLinks: [
    { label: "Home", href: "#top" },
    { label: "About", href: "#about" },
    { label: "Projects", href: "#projects" },
    { label: "Blogs", href: "#blogs" },
  ],
  hero: {
    greeting: "Hey, I'm",
    firstName: "Vinit",
    fullName: "Vinit Patil",
    avatarInitials: "VP",
    bioHtml:
      "<p>I'm a <strong>Full-Stack Developer.</strong></p><p>I build full products on my own, from the database up to <strong>deployment</strong>. I care a lot about the <strong>small stuff</strong>. Clean APIs, fast interfaces, interactions that actually <strong>feel right</strong>.</p><p>I mostly work with <strong>TypeScript</strong>, <strong>Next.js</strong>, <strong>React</strong>, and <strong>PostgreSQL</strong>.</p><p>Want to hire me? <a href=\"#contact\">Let's talk</a>. Based in Pune, India.</p>",
    roles: [
      "Full-Stack Developer.",
      "Software Engineer.",
      "Product Builder.",
    ],
    introPrefix: "I build full products on my own, from the database up to",
    keywords: [
      { word: "deployment", color: "#2563EB", icon: "rocket" },
      { word: "small stuff", color: "#C026D3", icon: "sparkles" },
      { word: "feel right", color: "#DC2626", icon: "heart" },
    ],
    stackHighlight: ["TypeScript", "Next.js", "React", "PostgreSQL"],
    hirePrompt: "Want to hire me?",
    hireCta: "Let's talk",
    location: "Based in Pune, India.",
    socials: [
      { platform: "x", label: "X", href: "https://x.com/vinitpatil193" },
      {
        platform: "linkedin",
        label: "LinkedIn",
        href: "https://linkedin.com/in/vinitpatil19",
      },
      {
        platform: "github",
        label: "GitHub",
        href: "https://github.com/Vinit1936",
      },
      {
        platform: "leetcode",
        label: "LeetCode",
        href: "https://leetcode.com/vinitpatil19",
      },
      {
        platform: "producthunt",
        label: "Product Hunt",
        href: "https://www.producthunt.com/@vinitpatil19",
      },
      {
        platform: "medium",
        label: "Medium",
        href: "https://vinit-patil.medium.com/",
      },
    ],
  },
  activity: {
    githubUsername: undefined,
    githubUrl: undefined,
    githubTotal: 0,
    githubWeeks: undefined,
    githubSyncedAt: undefined,
    leetcodeUsername: undefined,
    leetcodeUrl: undefined,
    leetcodeTotal: 0,
    leetcodeWeeks: undefined,
    leetcodeSyncedAt: undefined,
    yearLabel: "Last 12 months",
  },
  projects: [
    {
      id: "recall",
      title: "recall.",
      description:
        "Spaced-repetition engine for DSA practice. Schedules revisions across LeetCode, Codeforces, GFG, HackerRank, and CodeChef.",
      repoHref: "https://github.com/Vinit1936/recall",
      liveHref: "https://recallx.tech",
      stars: 28,
      badge: "300+ users",
      accentFrom: "#18181b",
      accentTo: "#27272a",
      stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS"],
    },
    {
      id: "livinn",
      title: "Livinn",
      description:
        "Full-stack property listings app with auth, image uploads, and interactive maps.",
      repoHref: "https://github.com/Vinit1936/Livinn",
      accentFrom: "#0f172a",
      accentTo: "#1e293b",
      stack: ["Node.js", "Express", "MongoDB", "Mapbox"],
    },
  ],
  blogs: [
    {
      id: "ai-coding-agents",
      title: "How a Few Markdown Files Made My AI Coding Agents Better",
      description:
        "A practical breakdown of structuring persistent context for AI coding agents. How lightweight files like design.md, AGENTS.md, and architecture.md eliminate prompt repetition and keep agent outputs aligned.",
      readTime: "4 min read",
      href: "https://vinit-patil.medium.com/how-a-few-markdown-files-made-my-ai-coding-agents-better-641d9dbae5ef",
    },
    {
      id: "this-keyword",
      title: "If this Confuses You in JavaScript, Read This",
      description:
        "A deep dive into execution context, runtime binding, and how the 'this' keyword behaves across regular functions, explicit binding (call, apply, bind), and lexical arrow functions.",
      readTime: "4 min read",
      href: "https://vinit-patil.medium.com/if-this-confuses-you-in-javascript-read-this-19c7c17e366d",
    },
    {
      id: "js-promises",
      title: "Did JavaScript Actually Keep That Promise?",
      description:
        "An under-the-hood exploration of asynchronous JavaScript. Breaks down Promise states, the microtask queue vs. macrotask queue, and how the event loop handles non-blocking concurrency.",
      readTime: "5 min read",
      href: "https://vinit-patil.medium.com/did-javascript-actually-keep-that-promise-afaeddbff5df",
    },
  ],
  achievements: [
    {
      id: "odoo-hackathon-2026",
      award: "Finalist",
      title: "Odoo Hackathon 2026",
      location: "Odoo Office, Gandhinagar",
      year: "2026",
      highlight: "Final 24-Hour Round",
      description:
        "Selected for the Final 24-Hour Round after an 8-hour virtual hackathon. Built AssetFlow: an enterprise asset and resource management platform for asset tracking, allocations, and approval workflows.",
      certificateUrl:
        "https://drive.google.com/file/d/1ltp-ZT5YzQpCnkw2P2rmBa4C983CSB0X/view",
    },
    {
      id: "tech-spark-hackathon-2026",
      award: "Winner",
      title: "Tech Spark Hackathon",
      location: "MMCOE, Pune",
      year: "2026",
      highlight: "1st Prize (30+ teams)",
      description:
        "Won 1st Prize among 30+ teams. Built TalvoAI: an AI mock interview platform featuring real-time conversational voice interaction and adaptive questioning.",
      certificateUrl:
        "https://drive.google.com/file/d/1rue6aPUNXIaDqI52AxP9DPt_2lrT4ME1/view",
    },
    {
      id: "innoventure-hackathon-2026",
      award: "First Runner-Up",
      title: "Innoventure Hackathon",
      location: "MIT AOE, Pune",
      year: "2026",
      highlight: "2nd Place (100+ teams)",
      description:
        "Secured 2nd Place among 100+ teams. Built Lifeline: an emergency healthcare coordination platform for critical care response and patient dispatch.",
      certificateUrl:
        "https://drive.google.com/file/d/1lBpHaFjb3_FnND1gzvRMeuaKyi2ExKOJ/view",
    },
  ],
  techStack: [
    "JavaScript",
    "TypeScript",
    "C++",
    "Java",
    "React",
    "Next.js",
    "Node.js",
    "Express",
    "Bun",
    "Tailwind CSS",
    "MongoDB",
    "MySQL",
    "PostgreSQL",
    "Prisma",
    "Docker",
    "Git",
    "GitHub",
    "Postman",
    "Vercel",
  ],
  contact: {
    email: "hello@example.dev",
    calHref: "https://cal.com/vinitpatil193",
    xHref: "https://x.com/vinitpatil193",
    linkedinHref: "https://www.linkedin.com/in/vinitpatil19/",
  },
  footer: {
    creditName: "Vinit",
    location: "Pune, India",
    visitorLabel: "1,248th",
    socials: [
      { platform: "x", label: "X", href: "https://x.com/vinitpatil193" },
      {
        platform: "linkedin",
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/vinitpatil19/",
      },
      {
        platform: "github",
        label: "GitHub",
        href: "https://github.com/Vinit1936",
      },
      {
        platform: "medium",
        label: "Medium",
        href: "https://vinit-patil.medium.com/",
      },
      {
        platform: "email",
        label: "Email",
        href: "mailto:hello@example.dev",
      },
      {
        platform: "calendar",
        label: "Cal.com",
        href: "https://cal.com/vinitpatil193",
      },
      {
        platform: "producthunt",
        label: "Product Hunt",
        href: "https://www.producthunt.com/@vinitpatil19",
      },
      {
        platform: "leetcode",
        label: "LeetCode",
        href: "https://leetcode.com/vinitpatil19",
      },
    ],
  },
};

export function serializeVinitToDocument(
  data: VinitTemplateData,
  title: string,
  accentColor = "#5b51eb"
): Record<string, unknown> {
  return {
    schemaVersion: 1,
    meta: {
      title: title.slice(0, 120),
      description: `${data.hero.fullName} — Personal Portfolio`.slice(0, 300),
    },
    theme: {
      preset: "vinit-developer",
      mode: data.mode,
      accentColor,
      fontFamily: "inter",
    },
    sections: [
      {
        id: "sec_hero",
        type: "hero",
        variant: "vinit-hero",
        visible: true,
        order: 0,
        props: {
          navLinks: data.navLinks,
          hero: data.hero,
          layout: {
            sectionOrder: normalizeSectionOrder(data.sectionOrder),
            hiddenSections: normalizeHiddenSections(data.hiddenSections),
          },
        },
      },
      {
        id: "sec_activity",
        type: "about",
        variant: "vinit-activity",
        visible: true,
        order: 1,
        props: {
          activity: data.activity,
          techStack: data.techStack,
        },
      },
      {
        id: "sec_projects",
        type: "projects",
        variant: "vinit-projects",
        visible: true,
        order: 2,
        props: {
          projects: data.projects,
        },
      },
      {
        id: "sec_experience",
        type: "experience",
        variant: "vinit-experience",
        visible: true,
        order: 3,
        props: {
          blogs: data.blogs,
          achievements: data.achievements,
        },
      },
      {
        id: "sec_contact",
        type: "contact",
        variant: "vinit-contact",
        visible: true,
        order: 4,
        props: {
          contact: data.contact,
          footer: data.footer,
        },
      },
    ],
  };
}

export function hydrateVinitFromDocument(
  doc: Record<string, unknown> | undefined | null,
  fallbackMode: "dark" | "light" = "dark"
): VinitTemplateData {
  const base: VinitTemplateData = structuredClone(VINIT_DEVELOPER_PRESET);
  base.mode = fallbackMode;

  if (!doc || typeof doc !== "object") return base;

  const theme = doc.theme as Record<string, unknown> | undefined;
  if (theme && (theme.mode === "dark" || theme.mode === "light")) {
    base.mode = theme.mode;
  }

  const sections = doc.sections;
  if (!Array.isArray(sections)) return base;

  for (const raw of sections) {
    if (!raw || typeof raw !== "object") continue;
    const sec = raw as { variant?: string; props?: Record<string, unknown> };
    const props = sec.props;
    if (!props || typeof props !== "object") continue;

    if (sec.variant === "vinit-hero") {
      if (Array.isArray(props.navLinks)) {
        base.navLinks = props.navLinks as VinitTemplateData["navLinks"];
      }
      if (props.hero && typeof props.hero === "object") {
        base.hero = {
          ...base.hero,
          ...(props.hero as Partial<VinitTemplateData["hero"]>),
        };
      }
      if (props.layout && typeof props.layout === "object") {
        const layout = props.layout as {
          sectionOrder?: unknown;
          hiddenSections?: unknown;
        };
        base.sectionOrder = normalizeSectionOrder(layout.sectionOrder);
        base.hiddenSections = normalizeHiddenSections(layout.hiddenSections);
      }
    } else if (sec.variant === "vinit-activity") {
      if (props.activity && typeof props.activity === "object") {
        base.activity = {
          ...base.activity,
          ...(props.activity as Partial<VinitTemplateData["activity"]>),
        };
      }
      if (Array.isArray(props.techStack)) {
        base.techStack = props.techStack as string[];
      }
    } else if (sec.variant === "vinit-projects" && Array.isArray(props.projects)) {
      base.projects = props.projects as VinitProject[];
    } else if (sec.variant === "vinit-experience") {
      if (Array.isArray(props.blogs)) {
        base.blogs = props.blogs as VinitBlog[];
      }
      if (Array.isArray(props.achievements)) {
        base.achievements = props.achievements as VinitAchievement[];
      }
    } else if (sec.variant === "vinit-contact") {
      if (props.contact && typeof props.contact === "object") {
        base.contact = {
          ...base.contact,
          ...(props.contact as Partial<VinitTemplateData["contact"]>),
        };
      }
      if (props.footer && typeof props.footer === "object") {
        base.footer = {
          ...base.footer,
          ...(props.footer as Partial<VinitTemplateData["footer"]>),
        };
      }
    }
  }

  return base;
}
