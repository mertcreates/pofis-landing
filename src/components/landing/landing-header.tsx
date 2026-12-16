"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import { content } from "@/content";
import { landingContent } from "@/landing-content";
import { ThemeToggle } from "@/components/theme-toggle";

export function LandingHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const header = headerRef.current;
    const endMarker = document.querySelector<HTMLElement>("[data-canvas-end]");
    if (!header || !endMarker) return;

    const updateSolid = (entry: IntersectionObserverEntry) => {
      const solid = !entry.isIntersecting && entry.boundingClientRect.top < header.offsetHeight;
      header.dataset.solid = String(solid);
    };

    const observer = new IntersectionObserver(
      ([entry]) => updateSolid(entry),
      { rootMargin: `-${header.offsetHeight}px 0px 0px 0px` },
    );

    observer.observe(endMarker);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const media = window.matchMedia("(min-width: 761px)");
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    media.addEventListener("change", onMediaChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      media.removeEventListener("change", onMediaChange);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className="landing-header"
      data-canvas-header=""
      data-solid="false"
      data-menu-open={menuOpen ? "true" : "false"}
    >
      <a className="wordmark" href="#top" aria-label={content.brand.name}>
        <img src="/pofi-mark-256.webp" width={30} height={30} alt="" />
        <span>
          {content.brand.wordmark}
          <span className="brand-dot">.</span>
        </span>
      </a>

      <nav className="landing-nav" aria-label="Sayfa içi gezinme">
        {landingContent.nav.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="landing-header-actions">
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
        <a className="landing-nav-cta" href="#kurulum" aria-label={landingContent.navCta}>
          <Download size={14} strokeWidth={2} aria-hidden="true" />
          <span>{landingContent.navCta}</span>
        </a>
        <button
          ref={menuBtnRef}
          type="button"
          className="landing-menu-btn"
          aria-expanded={menuOpen}
          aria-controls="landing-mobile-nav"
          aria-label={menuOpen ? landingContent.menuCloseLabel : landingContent.menuOpenLabel}
          title={menuOpen ? landingContent.menuCloseLabel : landingContent.menuOpenLabel}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={18} strokeWidth={2} aria-hidden="true" /> : <Menu size={18} strokeWidth={2} aria-hidden="true" />}
        </button>
      </div>

      <nav
        id="landing-mobile-nav"
        className="landing-mobile-nav"
        aria-label="Mobil gezinme"
        hidden={!menuOpen}
      >
        {landingContent.nav.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
