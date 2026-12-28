import { z } from "zod";

const SiteEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
});

const parsedEnv = SiteEnvSchema.safeParse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

const rawSiteUrl = parsedEnv.success && parsedEnv.data.NEXT_PUBLIC_SITE_URL
  ? parsedEnv.data.NEXT_PUBLIC_SITE_URL
  : "https://ferrum-files.vercel.app";

export const SITE_CONFIG = {
  name: "Ferrum Files",
  command: "ferrum",
  version: "0.1.0",
  siteUrl: rawSiteUrl.replace(/\/+$/, ""),
  githubRepo: "https://github.com/victoraranguren/ferrum-files",
  githubReleases: "https://github.com/victoraranguren/ferrum-files/releases/latest",
  githubIssues: "https://github.com/victoraranguren/ferrum-files/issues",
  authorName: "Victor Aranguren",
  authorUrl: "https://github.com/victoraranguren",
  debFilename: "Ferrum Files_0.1.0_amd64.deb",
  license: "MIT",
  stats: {
    binarySizeMb: "4.7 MB",
    debSizeMb: "2.06 MB",
    license: "MIT",
    telemetry: "0",
  },
} as const;
