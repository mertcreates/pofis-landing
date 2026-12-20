"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { Moon, Sun } from "lucide-react";
import { landingContent, type ThemePreviewSwatch } from "@/landing-content";

const MOODS = landingContent.pofiWorld.moods;
const THEMES = landingContent.pofiWorld.themes;
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function StableLabel({ text }: { text: string }) {
  return (
    <span className="stable-label">
      <span>{text}</span>
      <span className="stable-label-reserve" aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

export function PofiWorldSection() {
  const moodTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const themeBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [moodIdx, setMoodIdx] = useState(1); // Default to "Çalışırken"
  const [loadedMoods, setLoadedMoods] = useState<ReadonlySet<number>>(() => new Set([1]));
  const [previewMode, setPreviewMode] = useState<"light" | "dark">("light");
  const [lightThemeId, setLightThemeId] = useState("admiral");
  const [darkThemeId, setDarkThemeId] = useState("admiral");

  useIsomorphicLayoutEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const explicit = document.documentElement.dataset.theme;
      const dark = explicit === "dark" || (explicit !== "light" && media.matches);
      setPreviewMode(dark ? "dark" : "light");
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    media.addEventListener("change", sync);
    return () => {
      obs.disconnect();
      media.removeEventListener("change", sync);
    };
  }, []);

  const mood = MOODS[moodIdx];
  const activeThemeId = previewMode === "dark" ? darkThemeId : lightThemeId;
  const swatch = THEMES.find((item) => item.id === activeThemeId) ?? THEMES[0];
  const palette = (previewMode === "dark" ? swatch.dark : swatch.light) ?? swatch.light ?? swatch.dark!;

  const dualThemes = THEMES.filter((item) => item.light && item.dark);
  const lightOnlyThemes = THEMES.filter((item) => item.light && !item.dark);
  const darkOnlyThemes = THEMES.filter((item) => !item.light && item.dark);
  const visibleThemes =
    previewMode === "dark"
      ? [...dualThemes, ...darkOnlyThemes]
      : [...dualThemes, ...lightOnlyThemes];
  const exclusiveLabel =
    previewMode === "dark"
      ? landingContent.pofiWorld.darkOnlyGroup
      : landingContent.pofiWorld.lightOnlyGroup;

  function preloadMood(index: number) {
    setLoadedMoods((prev) => {
      if (prev.has(index)) return prev;
      const next = new Set(prev);
      next.add(index);
      return next;
    });
  }

  function selectMood(index: number) {
    preloadMood(index);
    setMoodIdx(index);
  }

  function handleMoodKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % MOODS.length;
    else if (event.key === "ArrowLeft") next = (index + MOODS.length - 1) % MOODS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = MOODS.length - 1;
    else return;
    event.preventDefault();
    selectMood(next);
    moodTabRefs.current[next]?.focus();
  }

  function selectTheme(item: ThemePreviewSwatch) {
    if (item.light && item.dark) {
      setLightThemeId(item.id);
      setDarkThemeId(item.id);
      return;
    }
    if (previewMode === "dark") {
      setDarkThemeId(item.id);
    } else {
      setLightThemeId(item.id);
    }
  }

  function handleThemeKey(event: KeyboardEvent<HTMLButtonElement>, themeId: string) {
    const idx = visibleThemes.findIndex((item) => item.id === themeId);
    if (idx === -1) return;
    let next = idx;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (idx + 1) % visibleThemes.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (idx + visibleThemes.length - 1) % visibleThemes.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = visibleThemes.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const nextItem = visibleThemes[next];
    if (!nextItem) return;
    selectTheme(nextItem);
    themeBtnRefs.current[nextItem.id]?.focus();
  }

  function renderThemeButton(
    item: ThemePreviewSwatch,
    mode: "light" | "dark",
    interactive = true,
  ) {
    const modeTokens = (mode === "dark" ? item.dark : item.light)!;
    const isChecked = activeThemeId === item.id;
    return (
      <button
        key={item.id}
        ref={
          interactive
            ? (el) => {
                themeBtnRefs.current[item.id] = el;
              }
            : undefined
        }
        type="button"
        role={interactive ? "radio" : undefined}
        aria-checked={interactive ? isChecked : undefined}
        tabIndex={interactive ? (isChecked ? 0 : -1) : -1}
        className="pofi-theme-btn"
        onClick={interactive ? () => selectTheme(item) : undefined}
        onKeyDown={interactive ? (event) => handleThemeKey(event, item.id) : undefined}
      >
        <span className="pofi-swatch" aria-hidden="true">
          <span
            className="pofi-swatch-sidebar"
            style={{ background: modeTokens.sidebar }}
          />
          <span
            className="pofi-swatch-room"
            style={{ background: modeTokens.surface }}
          >
            <span
              className="pofi-swatch-accent"
              style={{ background: modeTokens.accent }}
            />
          </span>
        </span>
        <StableLabel text={item.name} />
      </button>
    );
  }

  return (
    <section id="pofi" className="pofi-world-section" aria-labelledby="pofi-world-title">
      <div className="pofi-world-inner" data-reveal="fade">
        <div className="section-head">
          <h2 id="pofi-world-title" className="landing-section-title">
            {landingContent.pofiWorld.titlePrefix}{" "}
            <em>{landingContent.pofiWorld.titleEmphasis}</em>
          </h2>
          <p className="landing-section-lead">{landingContent.pofiWorld.lead}</p>
        </div>

        <div className="pofi-mood-card">
          <div
            className="pofi-mood-tabs"
            role="tablist"
            aria-label={landingContent.pofiWorld.moodTabsLabel}
          >
            {MOODS.map((item, idx) => {
              const selected = moodIdx === idx;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    moodTabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`mood-tab-${item.id}`}
                  aria-selected={selected}
                  aria-controls="mood-stage-panel"
                  tabIndex={selected ? 0 : -1}
                  className="pofi-mood-tab"
                  onClick={() => selectMood(idx)}
                  onMouseEnter={() => preloadMood(idx)}
                  onFocus={() => preloadMood(idx)}
                  onKeyDown={(event) => handleMoodKey(event, idx)}
                >
                  <StableLabel text={item.label} />
                </button>
              );
            })}
          </div>

          <div
            id="mood-stage-panel"
            role="tabpanel"
            aria-labelledby={`mood-tab-${mood.id}`}
            className="pofi-mood-stage"
          >
            <div className="pofi-mood-art" data-mood={mood.id}>
              {MOODS.map((item, idx) => {
                const active = idx === moodIdx;
                if (!active && !loadedMoods.has(idx)) return null;
                return (
                  <img
                    key={item.id}
                    src={item.image}
                    width={200}
                    height={200}
                    loading="lazy"
                    decoding="async"
                    alt={active ? `Pofi — ${item.label}` : ""}
                    data-active={active ? "true" : "false"}
                    aria-hidden={!active || undefined}
                  />
                );
              })}
            </div>

            <div className="pofi-mood-copy-stack">
              {MOODS.map((item, idx) => {
                const active = idx === moodIdx;
                return (
                  <div
                    key={item.id}
                    className="pofi-mood-copy"
                    data-active={active ? "true" : "false"}
                    aria-hidden={!active || undefined}
                  >
                    <div className="pofi-mood-status">
                      <strong>{item.statusLabel}</strong>
                      <span>{item.timeLabel}</span>
                    </div>
                    <blockquote className="pofi-mood-quote">
                      “{item.pofiMessage}”
                    </blockquote>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pofi-themes-strip">
          <div className="pofi-themes-meta">
            <div className="pofi-themes-head">
              <div>
                <h3>{landingContent.pofiWorld.themesTitle}</h3>
                <p>{landingContent.pofiWorld.themesCaption}</p>
              </div>
              <div
                className="pofi-mode-toggle"
                role="group"
                aria-label={landingContent.pofiWorld.themeModeLabel}
              >
                <button
                  type="button"
                  aria-pressed={previewMode === "light"}
                  onClick={() => setPreviewMode("light")}
                >
                  <Sun size={13} strokeWidth={1.8} aria-hidden="true" />
                  <StableLabel text={landingContent.pofiWorld.themeModeLight} />
                </button>
                <button
                  type="button"
                  aria-pressed={previewMode === "dark"}
                  onClick={() => setPreviewMode("dark")}
                >
                  <Moon size={13} strokeWidth={1.8} aria-hidden="true" />
                  <StableLabel text={landingContent.pofiWorld.themeModeDark} />
                </button>
              </div>
            </div>

            <div
              className="pofi-theme-swatches"
              role="radiogroup"
              aria-label={landingContent.pofiWorld.themesTitle}
            >
              <div className="pofi-theme-row">
                {dualThemes.map((item) => renderThemeButton(item, previewMode, true))}
              </div>
              <div className="pofi-theme-group-divider">
                <span className="pofi-theme-group-label">{exclusiveLabel}</span>
              </div>
              <div className="pofi-theme-exclusive-stack">
                <div
                  className="pofi-theme-exclusive-group"
                  data-active={previewMode === "light" ? "true" : "false"}
                  aria-hidden={previewMode !== "light" || undefined}
                >
                  {lightOnlyThemes.map((item) =>
                    renderThemeButton(item, "light", previewMode === "light"),
                  )}
                </div>
                <div
                  className="pofi-theme-exclusive-group"
                  data-active={previewMode === "dark" ? "true" : "false"}
                  aria-hidden={previewMode !== "dark" || undefined}
                >
                  {darkOnlyThemes.map((item) =>
                    renderThemeButton(item, "dark", previewMode === "dark"),
                  )}
                </div>
              </div>
            </div>
          </div>

          <div
            className="pofi-room-preview"
            role="img"
            aria-label={`${swatch.name} tema önizlemesi`}
            style={
              {
                "--preview-sidebar": palette.sidebar,
                "--preview-sidebar-ink": palette.sidebarInk,
                "--preview-sidebar-active": palette.sidebarActive,
                "--preview-sidebar-accent": palette.sidebarAccent,
                "--preview-sidebar-line": palette.sidebarLine,
                "--preview-surface": palette.surface,
                "--preview-paper": palette.paper,
                "--preview-accent": palette.accent,
                "--preview-soft": palette.accentSoft,
                "--preview-ink": palette.ink,
                "--preview-line": palette.line,
                "--preview-recorded": palette.durationRecorded,
                "--preview-estimated": palette.durationEstimated,
              } as CSSProperties
            }
          >
            <div className="pofi-room-sidebar" aria-hidden="true">
              <span className="pofi-room-brand">
                pofis<span>.</span>
              </span>
              <span className="pofi-room-pill is-active" />
              <span className="pofi-room-pill" />
              <span className="pofi-room-pill" />
            </div>
            <div className="pofi-room-canvas" aria-hidden="true">
              <div className="pofi-room-card">
                <span className="pofi-room-card-title">{swatch.name}</span>
                <div className="pofi-room-bar">
                  <span className="is-recorded" />
                  <span className="is-estimated" />
                </div>
                <div className="pofi-room-rows">
                  <i />
                  <i />
                </div>
              </div>
              <div className="pofi-room-card is-pofi">
                <img src={mood.image} width={48} height={48} loading="lazy" decoding="async" alt="" />
                <span>“{landingContent.pofiWorld.roomPreviewNote}”</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
