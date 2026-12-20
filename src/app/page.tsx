import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  BellDot,
  Code2,
  FolderLock,
  KeyRound,
  MessageCircle,
  Wifi,
} from "lucide-react";
import { content } from "@/content";
import { landingContent, type PrivacyPillar } from "@/landing-content";
import { InstallCard } from "@/components/install-card";
import { Footer } from "@/components/footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { HeroCanvas } from "@/components/landing/hero-canvas";
import { DesktopTour } from "@/components/landing/desktop-tour";
import { PlatformTags } from "@/components/landing/platform-tags";
import { PofiWorldSection } from "@/components/landing/pofi-world-section";
import { TaglineReveal } from "@/components/landing/tagline-reveal";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import "./landing.css";

const PILLAR_ICONS: Record<PrivacyPillar["id"], typeof Wifi> = {
  network: Wifi,
  vault: KeyRound,
  local: FolderLock,
  tray: BellDot,
  telegram: MessageCircle,
  oss: Code2,
};

export default async function LandingPage() {
  let version: string | undefined;
  try {
    const raw = await readFile(join(process.cwd(), "public/releases/windows/latest.json"), "utf8");
    version = JSON.parse(raw).version;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  return (
    <div id="top" className="landing-page">
      <a className="skip-link" href="#main-content">
        {landingContent.skipToContent}
      </a>

      <LandingHeader />

      <main id="main-content">
        <HeroCanvas />

        <section id="tanis" className="intro-section" aria-labelledby="intro-title">
          <div className="intro-copy">
            <h1 id="intro-title" className="intro-title">
              {landingContent.intro.titlePrefix}{" "}
              <em>{landingContent.intro.titleHighlight}</em>
            </h1>
            <p className="intro-lead">{landingContent.intro.lead}</p>
            <div className="intro-actions">
              <a className="landing-btn-primary" href="#kurulum">
                {landingContent.intro.primaryCta}
              </a>
              <a className="landing-btn-secondary" href="/changelog">
                {landingContent.intro.secondaryCta}
              </a>
            </div>
            <PlatformTags />
          </div>

          <DesktopTour />
        </section>

        <PofiWorldSection />

        <TaglineReveal />

        <section id="guven" className="privacy-section" aria-labelledby="privacy-title">
          <div className="section-head" data-reveal="fade">
            <h2 id="privacy-title" className="landing-section-title">
              {landingContent.privacy.titlePrefix}{" "}
              <em>{landingContent.privacy.titleEmphasis}</em>
            </h2>
            <p className="landing-section-lead">{landingContent.privacy.lead}</p>
          </div>

          <div className="privacy-grid" data-reveal="fade">
            {landingContent.privacy.pillars.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.id];
              return (
                <article key={pillar.id} className="privacy-card">
                  <div className="privacy-icon" aria-hidden="true">
                    <Icon size={20} strokeWidth={1.8} />
                  </div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section id="kurulum" className="finale-section" aria-labelledby="finale-title">
          <div className="finale-art-stage">
            <img
              className="finale-art finale-art-day"
              src="/landing/finale-clouds.webp"
              width={2400}
              height={1029}
              loading="lazy"
              alt={landingContent.finale.alt}
            />
            <img
              className="finale-art finale-art-night"
              src="/landing/finale-clouds-night.webp"
              width={2400}
              height={1029}
              loading="lazy"
              alt=""
              aria-hidden="true"
            />
          </div>
          <div className="finale-card" data-reveal="fade">
            <h2 id="finale-title">{landingContent.finale.title}</h2>
            <p className="finale-lead">{landingContent.finale.lead}</p>
            <InstallCard />
            <div className="finale-links">
              <a href="/changelog">{landingContent.finale.changelogLinkLabel}</a>
              <a
                href={content.links.sourceCode.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {content.links.sourceCode.label}
              </a>
            </div>
          </div>
        </section>

        <section id="sss" className="faq-section" aria-labelledby="faq-title">
          <div className="faq-aside" data-reveal="fade">
            <h2 id="faq-title">{landingContent.faq.title}</h2>
            <img
              className="faq-art"
              src="/landing/pofi-faq.webp"
              width={260}
              height={260}
              loading="lazy"
              alt={landingContent.faq.artAlt}
            />
          </div>

          <div className="faq-list" data-reveal="fade">
            {landingContent.faq.items.map((item) => (
              <details key={item.question}>
                <summary>
                  {item.question}
                  <span aria-hidden="true">+</span>
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <div className="landing-footer-wrap">
        <Footer version={version} />
      </div>

      <ScrollReveal />
    </div>
  );
}
