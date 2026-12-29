import { z } from "zod";

const SiteEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
});

const parsedEnv = SiteEnvSchema.safeParse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

const rawSiteUrl =
  parsedEnv.success && parsedEnv.data.NEXT_PUBLIC_SITE_URL
    ? parsedEnv.data.NEXT_PUBLIC_SITE_URL
    : "https://ferrum-files.vercel.app";

const githubRepo = "https://github.com/victoraranguren/ferrum-files";
const releaseTag = "v0.1.0-beta.10";
const debFilename = "ferrum-files_0.1.0-beta.10_amd64.deb";
const tarballFilename = "ferrum-files_0.1.0-beta.10_linux_x86_64.tar.xz";

export const SITE_CONFIG = {
  name: "Ferrum Files",
  command: "ferrum",
  version: "0.1.0-beta.10",
  releaseTag,
  siteUrl: rawSiteUrl.replace(/\/+$/, ""),
  githubRepo,
  githubReleases: `${githubRepo}/releases`,
  githubReleaseTagUrl: `${githubRepo}/releases/tag/${releaseTag}`,
  debDownloadUrl: `${githubRepo}/releases/download/${releaseTag}/${debFilename}`,
  tarballDownloadUrl: `${githubRepo}/releases/download/${releaseTag}/${tarballFilename}`,
  installScriptUrl:
    "https://raw.githubusercontent.com/victoraranguren/ferrum-files/main/install.sh",
  installCommand:
    "curl -fsSL https://raw.githubusercontent.com/victoraranguren/ferrum-files/main/install.sh | bash",
  githubIssues: `${githubRepo}/issues`,
  authorName: "Victor Aranguren",
  authorUrl: "https://github.com/victoraranguren",
  debFilename,
  tarballFilename,
  license: "MIT",
  stats: {
    binarySizeMb: "4.7 MB",
    debSizeMb: "2.06 MB",
    telemetry: "0",
    license: "MIT",
  },
} as const;
