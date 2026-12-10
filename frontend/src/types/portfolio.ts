import { z } from "zod";

export const SectionTypeSchema = z.enum([
  "hero",
  "about",
  "projects",
  "experience",
  "contact",
]);

export const ThemeModeSchema = z.enum(["light", "dark"]);

export const PortfolioMetaSchema = z.object({
  title: z.string().max(120).default("My Portfolio"),
  description: z.string().max(300).default(""),
});

export const PortfolioThemeSchema = z.object({
  preset: z.string().max(64).default("minimal-dark"),
  mode: ThemeModeSchema.default("dark"),
  accentColor: z.string().max(32).default("#6366f1"),
  fontFamily: z.string().max(64).default("inter"),
});

export const PortfolioSectionSchema = z.object({
  id: z.string().min(1).max(64),
  type: SectionTypeSchema,
  variant: z.string().min(1).max(64),
  visible: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
  props: z.record(z.string(), z.unknown()).default({}),
});

export const PortfolioDocumentSchema = z.object({
  schemaVersion: z.number().int().min(1).default(1),
  meta: PortfolioMetaSchema,
  theme: PortfolioThemeSchema,
  sections: z.array(PortfolioSectionSchema),
});

export type SectionType = z.infer<typeof SectionTypeSchema>;
export type ThemeMode = z.infer<typeof ThemeModeSchema>;
export type PortfolioMeta = z.infer<typeof PortfolioMetaSchema>;
export type PortfolioTheme = z.infer<typeof PortfolioThemeSchema>;
export type PortfolioSection = z.infer<typeof PortfolioSectionSchema>;
export type PortfolioDocument = z.infer<typeof PortfolioDocumentSchema>;
