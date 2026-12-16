"use client";

import { Fragment } from "react";
import { landingContent } from "@/landing-content";

export function PlatformTags() {
  function jumpToPlatform(tabIndex: number) {
    window.dispatchEvent(new CustomEvent("pofis:select-platform", { detail: { index: tabIndex } }));
    const target = document.getElementById("kurulum");
    target?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="intro-platforms" aria-label="Desteklenen sistemler">
      {landingContent.intro.platforms.map((platform, index) => (
        <Fragment key={platform.id}>
          {index > 0 && (
            <span className="intro-platform-sep" aria-hidden="true">
              ·
            </span>
          )}
          <button
            type="button"
            className="intro-platform-link"
            onClick={() => jumpToPlatform(platform.tabIndex)}
          >
            {platform.label}
          </button>
        </Fragment>
      ))}
    </div>
  );
}
