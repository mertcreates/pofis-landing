"use client";

import { useEffect, useState } from "react";
import { landingContent } from "@/landing-content";

function readIsDark(): boolean {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === "dark") return true;
  if (explicit === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function FinaleArt() {
  const [loadNight, setLoadNight] = useState(false);

  useEffect(() => {
    const sync = () => {
      if (readIsDark()) setLoadNight(true);
    };
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div className="finale-art-stage">
      <img
        className="finale-art finale-art-day"
        src="/landing/finale-clouds.webp"
        srcSet="/landing/finale-clouds-1400.webp 1400w, /landing/finale-clouds.webp 2400w"
        sizes="(max-width: 700px) 700px, 100vw"
        width={2400}
        height={1029}
        loading="lazy"
        decoding="async"
        alt={landingContent.finale.alt}
      />
      {loadNight && (
        <img
          className="finale-art finale-art-night"
          src="/landing/finale-clouds-night.webp"
          srcSet="/landing/finale-clouds-night-1400.webp 1400w, /landing/finale-clouds-night.webp 2400w"
          sizes="(max-width: 700px) 700px, 100vw"
          width={2400}
          height={1029}
          loading="lazy"
          decoding="async"
          alt=""
          aria-hidden="true"
        />
      )}
    </div>
  );
}
