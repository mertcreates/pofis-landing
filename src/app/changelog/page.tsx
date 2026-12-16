import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ChangelogView } from "@/components/changelog-view";
import { Footer } from "@/components/footer";
import { ThemeToggle } from "@/components/theme-toggle";
import { content } from "@/content";
import { parseChangelog } from "@/lib/changelog";

export const metadata: Metadata = {
  title: content.changelog.title,
  description: content.changelog.description,
  alternates: {
    canonical: "/changelog",
  },
  openGraph: {
    title: `${content.changelog.title} · ${content.brand.name}`,
    description: content.changelog.description,
    url: "/changelog",
  },
};

export default async function ChangelogPage() {
  const raw = await readFile(join(process.cwd(), "public/releases/changelog.json"), "utf8");
  const releases = parseChangelog(JSON.parse(raw));

  return (
    <div className="page-wrapper">
      <header className="page-header">
        <a className="wordmark" href="/" aria-label={content.brand.name}>
          <img src="/pofi-mark-256.webp" width="30" height="30" alt="" />
          <span>
            {content.brand.wordmark}
            <span className="brand-dot">.</span>
          </span>
        </a>
        <div className="page-header-actions">
          <a
            className="github-link"
            href={content.links.sourceCode.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={content.links.sourceCode.label}
            title={content.links.sourceCode.label}
          >
            <span className="github-mark" aria-hidden="true" />
          </a>
          <ThemeToggle />
        </div>
      </header>

      <main className="changelog-container">
        <ChangelogView releases={releases} />
      </main>

      <Footer version={releases[0]?.version} isChangelog />
    </div>
  );
}
