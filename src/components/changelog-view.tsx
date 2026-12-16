"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { content } from "@/content";
import { parseChangelogNote, type ChangelogRelease } from "@/lib/changelog";

export const INITIAL_VISIBLE_RELEASES = 5;

type ChangelogGroupKind = "features" | "fixes" | "maintenance";

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function releaseId(version: string) {
  return `surum-${version.replaceAll(".", "-")}`;
}

function releaseGroups(release: ChangelogRelease) {
  return [
    ["features", content.changelog.categories.features, release.features],
    ["fixes", content.changelog.categories.fixes, release.fixes],
    ["maintenance", content.changelog.categories.maintenance, release.maintenance],
  ].filter(
    (group): group is [ChangelogGroupKind, string, readonly string[]] => !!group[2]?.length,
  );
}

function ChangelogNoteText({ text }: { text: string }) {
  const { lead, body } = parseChangelogNote(text);
  return (
    <>
      {lead && (
        <>
          <strong className="changelog-note-lead">{lead}:</strong>{" "}
        </>
      )}
      {body.map((segment, index) => {
        if (segment.kind === "kbd") {
          return <kbd className="changelog-kbd" key={index}>{segment.value}</kbd>;
        }
        if (segment.kind === "code") {
          return <code className="changelog-code" key={index}>{segment.value}</code>;
        }
        return <Fragment key={index}>{segment.value}</Fragment>;
      })}
    </>
  );
}

/**
 * Yayımlanan Pofis sürümlerini uygulama içi görünümle uyumlu zaman çizelgesiyle sunar.
 */
export function ChangelogView({ releases }: { releases: readonly ChangelogRelease[] }) {
  const [showAll, setShowAll] = useState(false);
  const releaseHeadingRefs = useRef(new Map<string, HTMLHeadingElement>());
  const pendingRevealVersionRef = useRef<string | null>(null);
  const pendingHashScrollRef = useRef<string | null>(null);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const match = releases.find(entry => releaseId(entry.version) === hash);
    if (!match) return;
    const index = releases.indexOf(match);
    if (index >= INITIAL_VISIBLE_RELEASES) {
      pendingHashScrollRef.current = match.version;
      setShowAll(true);
    } else {
      document.getElementById(hash)?.scrollIntoView({ block: "start", behavior: "instant" });
      releaseHeadingRefs.current.get(match.version)?.focus({ preventScroll: true });
    }
  }, [releases]);

  useEffect(() => {
    if (!showAll) return;
    if (pendingHashScrollRef.current) {
      const version = pendingHashScrollRef.current;
      pendingHashScrollRef.current = null;
      document.getElementById(releaseId(version))?.scrollIntoView({ block: "start", behavior: "instant" });
      releaseHeadingRefs.current.get(version)?.focus({ preventScroll: true });
      return;
    }
    if (pendingRevealVersionRef.current) {
      const revealedVersion = pendingRevealVersionRef.current;
      pendingRevealVersionRef.current = null;
      releaseHeadingRefs.current.get(revealedVersion)?.focus({ preventScroll: true });
    }
  }, [showAll]);

  const visibleReleases = showAll ? releases : releases.slice(0, INITIAL_VISIBLE_RELEASES);
  const hiddenCount = Math.max(0, releases.length - visibleReleases.length);

  return (
    <section className="changelog-page" aria-labelledby="changelog-title">
      <header className="changelog-header">
        <h1 id="changelog-title">{content.changelog.title}</h1>
        <a className="changelog-back" href="/">
          <ArrowLeft size={15} aria-hidden="true" />
          {content.changelog.backLabel}
        </a>
      </header>
      <ol className="changelog-timeline" role="list">
        {visibleReleases.map((release, index) => {
          const isLatest = index === 0;
          const id = releaseId(release.version);
          return (
            <li
              className="changelog-stop"
              data-latest={isLatest || undefined}
              key={release.version}
            >
              <article
                className="changelog-release"
                id={id}
                aria-labelledby={`${id}-title`}
                aria-current={isLatest ? "true" : undefined}
              >
                <header className="changelog-meta">
                  <div className="changelog-meta-heading">
                    <h2
                      id={`${id}-title`}
                      tabIndex={-1}
                      ref={node => {
                        if (node) releaseHeadingRefs.current.set(release.version, node);
                        else releaseHeadingRefs.current.delete(release.version);
                      }}
                    >
                      v{release.version}
                    </h2>
                    <time dateTime={release.publishedOn}>
                      {dateFormatter.format(new Date(`${release.publishedOn}T12:00:00Z`))}
                    </time>
                  </div>
                  {isLatest && (
                    <span className="changelog-badge is-current">{content.changelog.latestBadge}</span>
                  )}
                </header>
                <div className="changelog-rail" aria-hidden="true">
                  <span className="changelog-marker" />
                </div>
                <div className="changelog-body">
                  {release.summary && <p className="changelog-summary">{release.summary}</p>}
                  <div className="changelog-groups">
                    {releaseGroups(release).map(([kind, title, items]) => (
                      <section className={`changelog-group is-${kind}`} key={kind}>
                        <h3 className="changelog-group-title">
                          <span className="changelog-group-dot" aria-hidden="true" />
                          {title}
                        </h3>
                        <ul className="changelog-list">
                          {items.map(item => (
                            <li key={item}>
                              <ChangelogNoteText text={item} />
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
      {hiddenCount > 0 && (
        <div className="changelog-older-row">
          <div className="changelog-older-slot">
            <button
              type="button"
              className="changelog-older"
              onClick={() => {
                pendingRevealVersionRef.current = releases[INITIAL_VISIBLE_RELEASES]?.version ?? null;
                setShowAll(true);
              }}
            >
              {content.changelog.showOlderLabel} ({hiddenCount})
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
