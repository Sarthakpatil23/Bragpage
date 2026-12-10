"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  GripVertical,
  Moon,
  Sparkles,
  Sun,
} from "lucide-react";
import { SlidingTabs } from "./sliding-tabs";
import { cn } from "@/lib/cn";

type PersonaKey = "developer" | "designer" | "student";

interface PersonaPreview {
  handle: string;
  name: string;
  role: string;
  location: string;
  bio: string;
  accent: string;
  skills: string[];
  projects: {
    title: string;
    tag: string;
    summary: string;
    metric: string;
  }[];
  experience: {
    org: string;
    role: string;
    period: string;
  }[];
}

const PERSONAS: Record<PersonaKey, PersonaPreview> = {
  developer: {
    handle: "bragpage.dev/aarav",
    name: "Aarav Mehta",
    role: "Full-Stack Systems Engineer",
    location: "Bengaluru · Open to roles",
    bio: "I build fast developer tools, Postgres-backed APIs, and clean web interfaces. Previously shipping infra at early-stage startups.",
    accent: "#4338CA",
    skills: ["TypeScript", "Next.js", "Python", "FastAPI", "Postgres", "Docker"],
    projects: [
      {
        title: "QueryPulse",
        tag: "Open Source",
        summary: "Real-time Postgres query profiler with zero-overhead tracing.",
        metric: "1.4k ★",
      },
      {
        title: "DeployLite",
        tag: "SaaS",
        summary: "One-command preview environments for FastAPI & Next.js teams.",
        metric: "840 users",
      },
    ],
    experience: [
      { org: "Stackgrid", role: "Software Engineer", period: "2024 – Present" },
      { org: "IIT Pune", role: "B.Tech Computer Science", period: "2020 – 2024" },
    ],
  },
  designer: {
    handle: "bragpage.dev/maya",
    name: "Maya Kulkarni",
    role: "Product & Brand Designer",
    location: "Mumbai · Freelance",
    bio: "Crafting calm product systems, interactive prototypes, and editorial web experiences for ambitious software teams.",
    accent: "#FF4D1A",
    skills: ["Figma", "Design Systems", "Prototyping", "Motion", "Tailwind"],
    projects: [
      {
        title: "Kanso Notes",
        tag: "Product Design",
        summary: "Keyboard-first writing app designed for clarity and zero clutter.",
        metric: "Featured",
      },
      {
        title: "Looma Pay",
        tag: "Design System",
        summary: "Unified 64 accessible components across web and mobile checkout.",
        metric: "−38% dropoff",
      },
    ],
    experience: [
      { org: "Studio North", role: "Senior Product Designer", period: "2023 – Present" },
      { org: "NID", role: "B.Des Interaction Design", period: "2019 – 2023" },
    ],
  },
  student: {
    handle: "bragpage.dev/rohan",
    name: "Rohan Desai",
    role: "CS Undergrad & ML Builder",
    location: "Final Year · Summer ’27 Internships",
    bio: "Building practical AI apps and winning campus hackathons. Love turning weekend prototypes into tools people actually use.",
    accent: "#0F766E",
    skills: ["Python", "PyTorch", "React", "SQL", "Git"],
    projects: [
      {
        title: "NoteGraph",
        tag: "Hackathon Winner",
        summary: "Turns lecture PDFs into interactive revision flashcards in seconds.",
        metric: "1st Place",
      },
      {
        title: "CampusRide",
        tag: "Side Project",
        summary: "Verified carpool matching for 2,000+ university students.",
        metric: "2.1k rides",
      },
    ],
    experience: [
      { org: "ACM Chapter", role: "Technical Lead", period: "2025 – Present" },
      { org: "VIT", role: "B.Tech Computer Science (9.1 CGPA)", period: "2023 – 2027" },
    ],
  },
};

const PERSONA_OPTIONS = [
  { value: "developer", label: "Developer" },
  { value: "designer", label: "Designer" },
  { value: "student", label: "Student" },
] as const;

export function HeroPreview() {
  const [persona, setPersona] = useState<PersonaKey>("developer");
  const [darkMode, setDarkMode] = useState(false);

  const data = PERSONAS[persona];

  return (
    <div className="w-full">
      {/* Live interactive control strip above the macOS preview */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--color-text-muted)]">
          <Sparkles
            className="h-3.5 w-3.5 text-[var(--color-brand-accent)]"
            aria-hidden="true"
          />
          <span>Try switching templates live:</span>
        </div>

        <div className="flex items-center gap-2.5">
          <SlidingTabs
            options={PERSONA_OPTIONS}
            value={persona}
            onChange={setPersona}
            ariaLabel="Choose portfolio template preview"
          />

          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            aria-label={darkMode ? "Switch preview to light mode" : "Switch preview to dark mode"}
            className="bp-btn-secondary bp-btn-sm rounded-full text-[13px]"
          >
            {darkMode ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[var(--color-brand-accent)]" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[var(--color-cta-solid)]" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Monochrome macOS Browser Frame (Tally signature chrome) */}
      <div className="bp-browser overflow-hidden">
        {/* Window Top Chrome */}
        <div className="flex items-center justify-between border-b border-[var(--color-border-hairline)] bg-[var(--color-chrome-bg)] px-4 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-chrome-dot)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-chrome-dot)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-chrome-dot)]" />
          </div>

          <div className="rounded-[7px] bg-[var(--color-bg-pill)] px-3 py-1 text-[12px] font-medium text-[var(--color-text-secondary)] tabular-nums">
            {data.handle}
          </div>

          <div className="hidden items-center gap-1.5 text-[11px] font-medium text-[var(--color-text-muted)] sm:flex">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>Published</span>
          </div>
        </div>

        {/* Simulated Portfolio Body */}
        <div
          className={cn(
            "p-6 transition-colors duration-200 sm:p-10",
            darkMode ? "bg-[#121212] text-[#F4F4F2]" : "bg-[#FFFFFF] text-[#171717]"
          )}
        >
          <div className="mx-auto max-w-[720px] space-y-8">
            {/* Hero Block inside preview */}
            <div className="group relative rounded-lg border border-transparent p-3 -m-3 transition-colors duration-150 hover:border-dashed hover:border-[var(--color-brand-accent)]/50">
              <div className="mb-2 flex items-center justify-between">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                    darkMode
                      ? "bg-white/10 text-zinc-300"
                      : "bg-[#F5F5F4] text-[#5F5E5A]"
                  )}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: data.accent }}
                  />
                  {data.location}
                </span>

                <span
                  className={cn(
                    "hidden items-center gap-1 rounded px-1.5 py-0.5 text-[11px] opacity-0 transition-opacity duration-150 group-hover:opacity-100 sm:inline-flex",
                    darkMode ? "bg-white/10 text-zinc-300" : "bg-[#F5F5F4] text-[#5F5E5A]"
                  )}
                >
                  <GripVertical className="h-3 w-3" aria-hidden="true" />
                  Hero · Minimal
                </span>
              </div>

              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h3 className="text-[26px] font-bold tracking-[-0.02em] leading-[1.15] sm:text-[32px]">
                    {data.name}
                  </h3>
                  <p
                    className="mt-1 text-[15px] font-medium"
                    style={{ color: darkMode ? "#A5B4FC" : data.accent }}
                  >
                    {data.role}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {data.skills.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className={cn(
                        "rounded-md px-2 py-1 text-[12px] font-medium",
                        darkMode
                          ? "bg-white/8 text-zinc-300"
                          : "bg-[#F4F4F3] text-[#37352F]"
                      )}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <p
                className={cn(
                  "mt-3 max-w-[58ch] text-[14.5px] leading-[1.55] text-pretty",
                  darkMode ? "text-zinc-400" : "text-[#5F5E5A]"
                )}
              >
                {data.bio}
              </p>
            </div>

            {/* Projects Block inside preview */}
            <div className="group relative rounded-lg border border-transparent p-3 -m-3 transition-colors duration-150 hover:border-dashed hover:border-[var(--color-brand-accent)]/50">
              <div className="mb-3 flex items-center justify-between">
                <p
                  className={cn(
                    "text-[12px] font-semibold uppercase tracking-[0.06em]",
                    darkMode ? "text-zinc-400" : "text-[#5F5E5A]"
                  )}
                >
                  Selected Work
                </p>
                <span
                  className={cn(
                    "hidden items-center gap-1 rounded px-1.5 py-0.5 text-[11px] opacity-0 transition-opacity duration-150 group-hover:opacity-100 sm:inline-flex",
                    darkMode ? "bg-white/10 text-zinc-300" : "bg-[#F5F5F4] text-[#5F5E5A]"
                  )}
                >
                  <GripVertical className="h-3 w-3" aria-hidden="true" />
                  Projects · Cards Grid
                </span>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                {data.projects.map((project) => (
                  <div
                    key={project.title}
                    className={cn(
                      "rounded-lg border p-4 transition-colors duration-150",
                      darkMode
                        ? "border-white/10 bg-white/[0.03]"
                        : "border-black/8 bg-[#FCFCFB]"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={cn(
                            "text-[11px] font-medium",
                            darkMode ? "text-zinc-400" : "text-[#5F5E5A]"
                          )}
                        >
                          {project.tag}
                        </span>
                        <h4 className="mt-0.5 text-[15px] font-semibold">
                          {project.title}
                        </h4>
                      </div>
                      <span
                        className={cn(
                          "inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                          darkMode
                            ? "bg-white/10 text-zinc-200"
                            : "bg-black/[0.05] text-[#37352F]"
                        )}
                      >
                        {project.metric}
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </div>
                    <p
                      className={cn(
                        "mt-2 text-[13px] leading-[1.5]",
                        darkMode ? "text-zinc-400" : "text-[#5F5E5A]"
                      )}
                    >
                      {project.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Experience / Education compact row */}
            <div
              className={cn(
                "flex flex-col gap-2 border-t pt-5 sm:flex-row sm:items-center sm:justify-between",
                darkMode ? "border-white/10" : "border-black/8"
              )}
            >
              {data.experience.map((item) => (
                <div key={item.org} className="flex items-baseline gap-2 text-[13px]">
                  <span className="font-semibold">{item.org}</span>
                  <span className={darkMode ? "text-zinc-400" : "text-[#5F5E5A]"}>
                    {item.role}
                  </span>
                  <span
                    className={cn(
                      "text-[12px] tabular-nums",
                      darkMode ? "text-zinc-500" : "text-[#777672]"
                    )}
                  >
                    · {item.period}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
