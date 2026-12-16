import { content } from "@/content";

export function Footer({ version, isChangelog = false }: { version?: string; isChangelog?: boolean }) {
  return (
    <footer className="app-footer">
      <div className="app-footer-left">
        <span>{content.footer.brand}</span>
        <span className="app-footer-dot" aria-hidden="true">
          ·
        </span>
        <span>{content.footer.tagline}</span>
      </div>
      <div className="app-footer-right">
        <a
          className="app-footer-link app-footer-version"
          href="/changelog"
          aria-current={isChangelog ? "page" : undefined}
        >
          {version ? `v${version}` : content.changelog.title}
        </a>
        <span className="app-footer-dot" aria-hidden="true">·</span>
        <a
          className="app-footer-link"
          href={content.footer.creditUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {content.footer.creditLabel}
        </a>
      </div>
    </footer>
  );
}
