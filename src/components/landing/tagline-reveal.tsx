"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { landingContent } from "@/landing-content";

const SCRIBBLE_OVER_PATHS = [
  "M 2 22 C 48 15, 128 9, 197 11 C 142 15, 68 19, 10 24 C 76 19, 146 14, 195 18",
  "M 3 20 C 52 13, 136 10, 196 13 C 142 16, 66 20, 12 22 C 74 18, 144 14, 195 18",
] as const;

export function TaglineReveal() {
  const innerRef = useRef<HTMLDivElement>(null);
  const words = useMemo(() => landingContent.manifesto.statement.split(" "), []);
  const [isStruck, setIsStruck] = useState<boolean>(true);
  const [activeCount, setActiveCount] = useState<number>(words.length);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsStruck(true);
      setActiveCount(words.length);
      return;
    }

    let inView = false;
    let rafId = 0;

    const updateWords = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh * 0.78 - rect.top) / (vh * 0.46);
      const progress = Math.max(0, Math.min(1, raw));
      const nextStruck = progress >= 0.08;
      const wordProgress = Math.max(0, Math.min(1, (progress - 0.16) / 0.84));
      const nextCount = Math.round(wordProgress * words.length);
      setIsStruck(nextStruck);
      setActiveCount(nextCount);
    };

    const schedule = () => {
      if (!inView || rafId) return;
      rafId = requestAnimationFrame(updateWords);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          updateWords();
          window.addEventListener("scroll", schedule, { passive: true });
        } else {
          window.removeEventListener("scroll", schedule);
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }
      },
      { threshold: 0, rootMargin: "40px 0px" },
    );

    observer.observe(el);
    updateWords();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [words.length]);

  return (
    <section
      id="manifesto"
      className="manifesto-section"
      aria-labelledby="manifesto-title"
    >
      <div ref={innerRef} className="manifesto-inner">
        <p className="manifesto-struck" data-struck={isStruck ? "true" : "false"}>
          {landingContent.manifesto.struckPhrases.map((phrase, index) => (
            <s key={phrase} className="manifesto-struck-item">
              <span className="manifesto-struck-text">{phrase}</span>
              <svg
                className="manifesto-struck-scribble"
                viewBox="0 0 200 32"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  className="manifesto-struck-path"
                  pathLength={1}
                  d={SCRIBBLE_OVER_PATHS[index % SCRIBBLE_OVER_PATHS.length]}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </s>
          ))}
        </p>

        <h2 id="manifesto-title" className="manifesto-statement">
          {words.map((word, index) => (
            <span
              key={`${word}-${index}`}
              className="manifesto-word"
              data-lit={index < activeCount ? "true" : "false"}
            >
              {word}
              {index < words.length - 1 ? " " : ""}
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}
