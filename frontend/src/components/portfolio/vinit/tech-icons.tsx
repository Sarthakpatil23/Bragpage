import React from "react";

export type TechCategory =
  | "Language"
  | "Frontend"
  | "Backend"
  | "Database"
  | "Cloud & DevOps"
  | "AI & Mobile"
  | "Tools";

export interface TechIconDef {
  id: string;
  name: string;
  category: TechCategory;
  aliases: readonly string[];
  lightSrc: string;
  darkSrc: string;
}

/**
 * Curated catalog of 81 pixel-accurate official full-color brand SVGs
 * (verbatim SVGL & Devicon originals with dedicated light/dark variants).
 */
export const TECH_STACK_CATALOG: readonly TechIconDef[] = [
  {
    "id": "javascript",
    "name": "JavaScript",
    "category": "Language",
    "aliases": [
      "js",
      "ecmascript",
      "es6"
    ],
    "lightSrc": "/icons/tech/javascript.svg",
    "darkSrc": "/icons/tech/javascript.svg"
  },
  {
    "id": "typescript",
    "name": "TypeScript",
    "category": "Language",
    "aliases": [
      "ts"
    ],
    "lightSrc": "/icons/tech/typescript.svg",
    "darkSrc": "/icons/tech/typescript.svg"
  },
  {
    "id": "python",
    "name": "Python",
    "category": "Language",
    "aliases": [
      "py",
      "python3"
    ],
    "lightSrc": "/icons/tech/python.svg",
    "darkSrc": "/icons/tech/python.svg"
  },
  {
    "id": "cplusplus",
    "name": "C++",
    "category": "Language",
    "aliases": [
      "cpp",
      "cxx",
      "cplusplus"
    ],
    "lightSrc": "/icons/tech/cplusplus.svg",
    "darkSrc": "/icons/tech/cplusplus.svg"
  },
  {
    "id": "c",
    "name": "C",
    "category": "Language",
    "aliases": [
      "clang"
    ],
    "lightSrc": "/icons/tech/c.svg",
    "darkSrc": "/icons/tech/c.svg"
  },
  {
    "id": "java",
    "name": "Java",
    "category": "Language",
    "aliases": [
      "jdk",
      "jvm"
    ],
    "lightSrc": "/icons/tech/java.svg",
    "darkSrc": "/icons/tech/java.svg"
  },
  {
    "id": "csharp",
    "name": "C#",
    "category": "Language",
    "aliases": [
      "csharp",
      "c-sharp"
    ],
    "lightSrc": "/icons/tech/csharp.svg",
    "darkSrc": "/icons/tech/csharp.svg"
  },
  {
    "id": "go",
    "name": "Go",
    "category": "Language",
    "aliases": [
      "golang"
    ],
    "lightSrc": "/icons/tech/go.svg",
    "darkSrc": "/icons/tech/go-dark.svg"
  },
  {
    "id": "rust",
    "name": "Rust",
    "category": "Language",
    "aliases": [
      "rs",
      "rustlang"
    ],
    "lightSrc": "/icons/tech/rust.svg",
    "darkSrc": "/icons/tech/rust-dark.svg"
  },
  {
    "id": "ruby",
    "name": "Ruby",
    "category": "Language",
    "aliases": [
      "rb"
    ],
    "lightSrc": "/icons/tech/ruby.svg",
    "darkSrc": "/icons/tech/ruby.svg"
  },
  {
    "id": "php",
    "name": "PHP",
    "category": "Language",
    "aliases": [],
    "lightSrc": "/icons/tech/php.svg",
    "darkSrc": "/icons/tech/php-dark.svg"
  },
  {
    "id": "swift",
    "name": "Swift",
    "category": "Language",
    "aliases": [],
    "lightSrc": "/icons/tech/swift.svg",
    "darkSrc": "/icons/tech/swift.svg"
  },
  {
    "id": "kotlin",
    "name": "Kotlin",
    "category": "Language",
    "aliases": [
      "kt"
    ],
    "lightSrc": "/icons/tech/kotlin.svg",
    "darkSrc": "/icons/tech/kotlin.svg"
  },
  {
    "id": "dart",
    "name": "Dart",
    "category": "Language",
    "aliases": [],
    "lightSrc": "/icons/tech/dart.svg",
    "darkSrc": "/icons/tech/dart.svg"
  },
  {
    "id": "react",
    "name": "React",
    "category": "Frontend",
    "aliases": [
      "reactjs",
      "react.js"
    ],
    "lightSrc": "/icons/tech/react.svg",
    "darkSrc": "/icons/tech/react-dark.svg"
  },
  {
    "id": "next-js",
    "name": "Next.js",
    "category": "Frontend",
    "aliases": [
      "nextjs",
      "next"
    ],
    "lightSrc": "/icons/tech/next-js.svg",
    "darkSrc": "/icons/tech/next-js-dark.svg"
  },
  {
    "id": "vue-js",
    "name": "Vue.js",
    "category": "Frontend",
    "aliases": [
      "vue",
      "vuejs"
    ],
    "lightSrc": "/icons/tech/vue-js.svg",
    "darkSrc": "/icons/tech/vue-js.svg"
  },
  {
    "id": "nuxt",
    "name": "Nuxt",
    "category": "Frontend",
    "aliases": [
      "nuxtjs",
      "nuxt.js"
    ],
    "lightSrc": "/icons/tech/nuxt.svg",
    "darkSrc": "/icons/tech/nuxt.svg"
  },
  {
    "id": "svelte",
    "name": "Svelte",
    "category": "Frontend",
    "aliases": [
      "sveltekit"
    ],
    "lightSrc": "/icons/tech/svelte.svg",
    "darkSrc": "/icons/tech/svelte.svg"
  },
  {
    "id": "angular",
    "name": "Angular",
    "category": "Frontend",
    "aliases": [
      "angularjs"
    ],
    "lightSrc": "/icons/tech/angular.svg",
    "darkSrc": "/icons/tech/angular.svg"
  },
  {
    "id": "astro",
    "name": "Astro",
    "category": "Frontend",
    "aliases": [
      "astrojs"
    ],
    "lightSrc": "/icons/tech/astro.svg",
    "darkSrc": "/icons/tech/astro-dark.svg"
  },
  {
    "id": "vite",
    "name": "Vite",
    "category": "Frontend",
    "aliases": [
      "vitejs"
    ],
    "lightSrc": "/icons/tech/vite.svg",
    "darkSrc": "/icons/tech/vite.svg"
  },
  {
    "id": "tailwind-css",
    "name": "Tailwind CSS",
    "category": "Frontend",
    "aliases": [
      "tailwind",
      "tailwindcss"
    ],
    "lightSrc": "/icons/tech/tailwind-css.svg",
    "darkSrc": "/icons/tech/tailwind-css.svg"
  },
  {
    "id": "html5",
    "name": "HTML5",
    "category": "Frontend",
    "aliases": [
      "html"
    ],
    "lightSrc": "/icons/tech/html5.svg",
    "darkSrc": "/icons/tech/html5.svg"
  },
  {
    "id": "css3",
    "name": "CSS3",
    "category": "Frontend",
    "aliases": [
      "css"
    ],
    "lightSrc": "/icons/tech/css3.svg",
    "darkSrc": "/icons/tech/css3.svg"
  },
  {
    "id": "sass",
    "name": "Sass",
    "category": "Frontend",
    "aliases": [
      "scss"
    ],
    "lightSrc": "/icons/tech/sass.svg",
    "darkSrc": "/icons/tech/sass.svg"
  },
  {
    "id": "redux",
    "name": "Redux",
    "category": "Frontend",
    "aliases": [
      "redux toolkit",
      "rtk"
    ],
    "lightSrc": "/icons/tech/redux.svg",
    "darkSrc": "/icons/tech/redux.svg"
  },
  {
    "id": "three-js",
    "name": "Three.js",
    "category": "Frontend",
    "aliases": [
      "threejs",
      "three"
    ],
    "lightSrc": "/icons/tech/three-js.svg",
    "darkSrc": "/icons/tech/three-js-dark.svg"
  },
  {
    "id": "framer-motion",
    "name": "Framer Motion",
    "category": "Frontend",
    "aliases": [
      "framer",
      "motion"
    ],
    "lightSrc": "/icons/tech/framer-motion.svg",
    "darkSrc": "/icons/tech/framer-motion-dark.svg"
  },
  {
    "id": "shadcn-ui",
    "name": "shadcn/ui",
    "category": "Frontend",
    "aliases": [
      "shadcn",
      "shadcnui"
    ],
    "lightSrc": "/icons/tech/shadcn-ui.svg",
    "darkSrc": "/icons/tech/shadcn-ui-dark.svg"
  },
  {
    "id": "node-js",
    "name": "Node.js",
    "category": "Backend",
    "aliases": [
      "node",
      "nodejs"
    ],
    "lightSrc": "/icons/tech/node-js.svg",
    "darkSrc": "/icons/tech/node-js.svg"
  },
  {
    "id": "express",
    "name": "Express",
    "category": "Backend",
    "aliases": [
      "expressjs",
      "express.js"
    ],
    "lightSrc": "/icons/tech/express.svg",
    "darkSrc": "/icons/tech/express-dark.svg"
  },
  {
    "id": "nestjs",
    "name": "NestJS",
    "category": "Backend",
    "aliases": [
      "nest",
      "nest.js"
    ],
    "lightSrc": "/icons/tech/nestjs.svg",
    "darkSrc": "/icons/tech/nestjs.svg"
  },
  {
    "id": "bun",
    "name": "Bun",
    "category": "Backend",
    "aliases": [
      "bunjs"
    ],
    "lightSrc": "/icons/tech/bun.svg",
    "darkSrc": "/icons/tech/bun.svg"
  },
  {
    "id": "deno",
    "name": "Deno",
    "category": "Backend",
    "aliases": [
      "denojs"
    ],
    "lightSrc": "/icons/tech/deno.svg",
    "darkSrc": "/icons/tech/deno-dark.svg"
  },
  {
    "id": "fastapi",
    "name": "FastAPI",
    "category": "Backend",
    "aliases": [
      "fast-api"
    ],
    "lightSrc": "/icons/tech/fastapi.svg",
    "darkSrc": "/icons/tech/fastapi.svg"
  },
  {
    "id": "django",
    "name": "Django",
    "category": "Backend",
    "aliases": [],
    "lightSrc": "/icons/tech/django.svg",
    "darkSrc": "/icons/tech/django-dark.svg"
  },
  {
    "id": "flask",
    "name": "Flask",
    "category": "Backend",
    "aliases": [],
    "lightSrc": "/icons/tech/flask.svg",
    "darkSrc": "/icons/tech/flask-dark.svg"
  },
  {
    "id": "spring-boot",
    "name": "Spring Boot",
    "category": "Backend",
    "aliases": [
      "spring",
      "springboot"
    ],
    "lightSrc": "/icons/tech/spring-boot.svg",
    "darkSrc": "/icons/tech/spring-boot.svg"
  },
  {
    "id": "laravel",
    "name": "Laravel",
    "category": "Backend",
    "aliases": [],
    "lightSrc": "/icons/tech/laravel.svg",
    "darkSrc": "/icons/tech/laravel.svg"
  },
  {
    "id": "graphql",
    "name": "GraphQL",
    "category": "Backend",
    "aliases": [
      "gql"
    ],
    "lightSrc": "/icons/tech/graphql.svg",
    "darkSrc": "/icons/tech/graphql.svg"
  },
  {
    "id": "trpc",
    "name": "tRPC",
    "category": "Backend",
    "aliases": [],
    "lightSrc": "/icons/tech/trpc.svg",
    "darkSrc": "/icons/tech/trpc.svg"
  },
  {
    "id": "hono",
    "name": "Hono",
    "category": "Backend",
    "aliases": [
      "honojs"
    ],
    "lightSrc": "/icons/tech/hono.svg",
    "darkSrc": "/icons/tech/hono.svg"
  },
  {
    "id": "kafka",
    "name": "Kafka",
    "category": "Backend",
    "aliases": [
      "apache kafka"
    ],
    "lightSrc": "/icons/tech/kafka.svg",
    "darkSrc": "/icons/tech/kafka-dark.svg"
  },
  {
    "id": "postgresql",
    "name": "PostgreSQL",
    "category": "Database",
    "aliases": [
      "postgres",
      "psql",
      "pg"
    ],
    "lightSrc": "/icons/tech/postgresql.svg",
    "darkSrc": "/icons/tech/postgresql.svg"
  },
  {
    "id": "mysql",
    "name": "MySQL",
    "category": "Database",
    "aliases": [],
    "lightSrc": "/icons/tech/mysql.svg",
    "darkSrc": "/icons/tech/mysql-dark.svg"
  },
  {
    "id": "mongodb",
    "name": "MongoDB",
    "category": "Database",
    "aliases": [
      "mongo"
    ],
    "lightSrc": "/icons/tech/mongodb.svg",
    "darkSrc": "/icons/tech/mongodb-dark.svg"
  },
  {
    "id": "redis",
    "name": "Redis",
    "category": "Database",
    "aliases": [],
    "lightSrc": "/icons/tech/redis.svg",
    "darkSrc": "/icons/tech/redis.svg"
  },
  {
    "id": "sqlite",
    "name": "SQLite",
    "category": "Database",
    "aliases": [],
    "lightSrc": "/icons/tech/sqlite.svg",
    "darkSrc": "/icons/tech/sqlite.svg"
  },
  {
    "id": "prisma",
    "name": "Prisma",
    "category": "Database",
    "aliases": [
      "prisma orm"
    ],
    "lightSrc": "/icons/tech/prisma.svg",
    "darkSrc": "/icons/tech/prisma-dark.svg"
  },
  {
    "id": "drizzle",
    "name": "Drizzle",
    "category": "Database",
    "aliases": [
      "drizzle orm"
    ],
    "lightSrc": "/icons/tech/drizzle.svg",
    "darkSrc": "/icons/tech/drizzle-dark.svg"
  },
  {
    "id": "supabase",
    "name": "Supabase",
    "category": "Database",
    "aliases": [],
    "lightSrc": "/icons/tech/supabase.svg",
    "darkSrc": "/icons/tech/supabase.svg"
  },
  {
    "id": "firebase",
    "name": "Firebase",
    "category": "Database",
    "aliases": [],
    "lightSrc": "/icons/tech/firebase.svg",
    "darkSrc": "/icons/tech/firebase.svg"
  },
  {
    "id": "neon",
    "name": "Neon",
    "category": "Database",
    "aliases": [
      "neon postgres",
      "neondb"
    ],
    "lightSrc": "/icons/tech/neon.svg",
    "darkSrc": "/icons/tech/neon.svg"
  },
  {
    "id": "docker",
    "name": "Docker",
    "category": "Cloud & DevOps",
    "aliases": [],
    "lightSrc": "/icons/tech/docker.svg",
    "darkSrc": "/icons/tech/docker.svg"
  },
  {
    "id": "kubernetes",
    "name": "Kubernetes",
    "category": "Cloud & DevOps",
    "aliases": [
      "k8s"
    ],
    "lightSrc": "/icons/tech/kubernetes.svg",
    "darkSrc": "/icons/tech/kubernetes.svg"
  },
  {
    "id": "aws",
    "name": "AWS",
    "category": "Cloud & DevOps",
    "aliases": [
      "amazon web services",
      "amazon aws"
    ],
    "lightSrc": "/icons/tech/aws.svg",
    "darkSrc": "/icons/tech/aws-dark.svg"
  },
  {
    "id": "google-cloud",
    "name": "Google Cloud",
    "category": "Cloud & DevOps",
    "aliases": [
      "gcp",
      "google cloud platform"
    ],
    "lightSrc": "/icons/tech/google-cloud.svg",
    "darkSrc": "/icons/tech/google-cloud.svg"
  },
  {
    "id": "azure",
    "name": "Azure",
    "category": "Cloud & DevOps",
    "aliases": [
      "microsoft azure"
    ],
    "lightSrc": "/icons/tech/azure.svg",
    "darkSrc": "/icons/tech/azure.svg"
  },
  {
    "id": "cloudflare",
    "name": "Cloudflare",
    "category": "Cloud & DevOps",
    "aliases": [
      "cf",
      "cloudflare workers"
    ],
    "lightSrc": "/icons/tech/cloudflare.svg",
    "darkSrc": "/icons/tech/cloudflare.svg"
  },
  {
    "id": "vercel",
    "name": "Vercel",
    "category": "Cloud & DevOps",
    "aliases": [],
    "lightSrc": "/icons/tech/vercel.svg",
    "darkSrc": "/icons/tech/vercel-dark.svg"
  },
  {
    "id": "netlify",
    "name": "Netlify",
    "category": "Cloud & DevOps",
    "aliases": [],
    "lightSrc": "/icons/tech/netlify.svg",
    "darkSrc": "/icons/tech/netlify-dark.svg"
  },
  {
    "id": "linux",
    "name": "Linux",
    "category": "Cloud & DevOps",
    "aliases": [
      "ubuntu",
      "debian"
    ],
    "lightSrc": "/icons/tech/linux.svg",
    "darkSrc": "/icons/tech/linux.svg"
  },
  {
    "id": "nginx",
    "name": "Nginx",
    "category": "Cloud & DevOps",
    "aliases": [],
    "lightSrc": "/icons/tech/nginx.svg",
    "darkSrc": "/icons/tech/nginx.svg"
  },
  {
    "id": "terraform",
    "name": "Terraform",
    "category": "Cloud & DevOps",
    "aliases": [
      "tf"
    ],
    "lightSrc": "/icons/tech/terraform.svg",
    "darkSrc": "/icons/tech/terraform.svg"
  },
  {
    "id": "github-actions",
    "name": "GitHub Actions",
    "category": "Cloud & DevOps",
    "aliases": [
      "gh actions"
    ],
    "lightSrc": "/icons/tech/github-actions.svg",
    "darkSrc": "/icons/tech/github-actions.svg"
  },
  {
    "id": "git",
    "name": "Git",
    "category": "Tools",
    "aliases": [],
    "lightSrc": "/icons/tech/git.svg",
    "darkSrc": "/icons/tech/git.svg"
  },
  {
    "id": "github",
    "name": "GitHub",
    "category": "Tools",
    "aliases": [
      "gh"
    ],
    "lightSrc": "/icons/tech/github.svg",
    "darkSrc": "/icons/tech/github-dark.svg"
  },
  {
    "id": "postman",
    "name": "Postman",
    "category": "Tools",
    "aliases": [],
    "lightSrc": "/icons/tech/postman.svg",
    "darkSrc": "/icons/tech/postman.svg"
  },
  {
    "id": "figma",
    "name": "Figma",
    "category": "Tools",
    "aliases": [],
    "lightSrc": "/icons/tech/figma.svg",
    "darkSrc": "/icons/tech/figma.svg"
  },
  {
    "id": "vs-code",
    "name": "VS Code",
    "category": "Tools",
    "aliases": [
      "vscode",
      "visual studio code"
    ],
    "lightSrc": "/icons/tech/vs-code.svg",
    "darkSrc": "/icons/tech/vs-code.svg"
  },
  {
    "id": "stripe",
    "name": "Stripe",
    "category": "Tools",
    "aliases": [],
    "lightSrc": "/icons/tech/stripe.svg",
    "darkSrc": "/icons/tech/stripe.svg"
  },
  {
    "id": "mapbox",
    "name": "Mapbox",
    "category": "Tools",
    "aliases": [],
    "lightSrc": "/icons/tech/mapbox.svg",
    "darkSrc": "/icons/tech/mapbox-dark.svg"
  },
  {
    "id": "flutter",
    "name": "Flutter",
    "category": "AI & Mobile",
    "aliases": [],
    "lightSrc": "/icons/tech/flutter.svg",
    "darkSrc": "/icons/tech/flutter.svg"
  },
  {
    "id": "expo",
    "name": "Expo",
    "category": "AI & Mobile",
    "aliases": [
      "react native",
      "rn"
    ],
    "lightSrc": "/icons/tech/expo.svg",
    "darkSrc": "/icons/tech/expo-dark.svg"
  },
  {
    "id": "pytorch",
    "name": "PyTorch",
    "category": "AI & Mobile",
    "aliases": [],
    "lightSrc": "/icons/tech/pytorch.svg",
    "darkSrc": "/icons/tech/pytorch.svg"
  },
  {
    "id": "tensorflow",
    "name": "TensorFlow",
    "category": "AI & Mobile",
    "aliases": [
      "tfjs"
    ],
    "lightSrc": "/icons/tech/tensorflow.svg",
    "darkSrc": "/icons/tech/tensorflow-dark.svg"
  },
  {
    "id": "hugging-face",
    "name": "Hugging Face",
    "category": "AI & Mobile",
    "aliases": [
      "hf",
      "huggingface"
    ],
    "lightSrc": "/icons/tech/hugging-face.svg",
    "darkSrc": "/icons/tech/hugging-face.svg"
  },
  {
    "id": "langchain",
    "name": "LangChain",
    "category": "AI & Mobile",
    "aliases": [],
    "lightSrc": "/icons/tech/langchain.svg",
    "darkSrc": "/icons/tech/langchain.svg"
  },
  {
    "id": "claude",
    "name": "Claude",
    "category": "AI & Mobile",
    "aliases": [
      "anthropic"
    ],
    "lightSrc": "/icons/tech/claude.svg",
    "darkSrc": "/icons/tech/claude.svg"
  },
  {
    "id": "gemini",
    "name": "Gemini",
    "category": "AI & Mobile",
    "aliases": [
      "google gemini"
    ],
    "lightSrc": "/icons/tech/gemini.svg",
    "darkSrc": "/icons/tech/gemini.svg"
  }
];

function normalizeTechKey(raw: string): string {
  return raw.trim().toLowerCase().replace(/[\s._-]+/g, "");
}

const TECH_LOOKUP: Map<string, TechIconDef> = (() => {
  const map = new Map<string, TechIconDef>();
  for (const item of TECH_STACK_CATALOG) {
    map.set(item.name.toLowerCase(), item);
    map.set(normalizeTechKey(item.name), item);
    for (const alias of item.aliases) {
      map.set(alias.toLowerCase(), item);
      map.set(normalizeTechKey(alias), item);
    }
  }
  return map;
})();

export function findTechIcon(name: string): TechIconDef | null {
  if (!name) return null;
  const trimmed = name.trim().toLowerCase();
  if (!trimmed) return null;
  return (
    TECH_LOOKUP.get(trimmed) ?? TECH_LOOKUP.get(normalizeTechKey(trimmed)) ?? null
  );
}

export function searchTechCatalog(
  query: string,
  exclude: readonly string[] = [],
  limit = 8
): TechIconDef[] {
  const excludedSet = new Set(exclude.map((e) => normalizeTechKey(e)));
  const q = query.trim().toLowerCase();
  const qNorm = normalizeTechKey(query);

  const scored: Array<{ item: TechIconDef; score: number }> = [];
  for (const item of TECH_STACK_CATALOG) {
    if (excludedSet.has(normalizeTechKey(item.name))) continue;
    if (!q) {
      scored.push({ item, score: 1 });
      continue;
    }
    const nameLower = item.name.toLowerCase();
    const nameNorm = normalizeTechKey(item.name);
    if (nameLower === q || nameNorm === qNorm) {
      scored.push({ item, score: 100 });
    } else if (nameLower.startsWith(q) || nameNorm.startsWith(qNorm)) {
      scored.push({ item, score: 80 });
    } else if (
      item.aliases.some(
        (a) => a.toLowerCase() === q || normalizeTechKey(a) === qNorm
      )
    ) {
      scored.push({ item, score: 75 });
    } else if (
      nameLower.includes(q) ||
      item.aliases.some((a) => a.toLowerCase().includes(q)) ||
      item.category.toLowerCase().includes(q)
    ) {
      scored.push({ item, score: 50 });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}

export function TechStackIcon({
  name,
  isDark,
  className = "h-3.5 w-3.5",
}: {
  name: string;
  isDark?: boolean;
  className?: string;
}) {
  const icon = findTechIcon(name);
  if (!icon) return null;

  if (typeof isDark === "boolean") {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={isDark ? icon.darkSrc : icon.lightSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`shrink-0 object-contain ${className}`}
      />
    );
  }

  if (icon.lightSrc === icon.darkSrc) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={icon.lightSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`shrink-0 object-contain ${className}`}
      />
    );
  }

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={icon.lightSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`bp-logo-light shrink-0 object-contain ${className}`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={icon.darkSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`bp-logo-dark shrink-0 object-contain ${className}`}
      />
    </>
  );
}
