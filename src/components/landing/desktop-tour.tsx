"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Pause, Play } from "lucide-react";
import { landingContent, type TourChapterId } from "@/landing-content";

const CHAPTERS = landingContent.tour.chapters;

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

function TourScreen({ chapterId, active }: { chapterId: TourChapterId; active: boolean }) {
  const sceneProps = {
    "data-active": active ? "true" : "false",
    "aria-hidden": !active || undefined,
  };

  if (chapterId === "dayflow") {
    return (
      <div className="tour-scene" {...sceneProps}>
        <div className="tour-app-grid">
          <div className="tour-card">
            <div className="tour-card-head">
              <strong>Bugünkü mesai</strong>
              <span>Perşembe</span>
            </div>
            <div className="tour-metric-stack">
              <span className="tour-metric">7 sa 18 dk</span>
              <span className="tour-delta">Hedefe kalan · 42 dk</span>
            </div>
            <div className="tour-track-group">
              <div className="tour-track" aria-hidden="true">
                <span className="tour-track-recorded" style={{ width: "56%" }} />
                <span className="tour-track-estimated" style={{ width: "34%" }} />
              </div>
              <div className="tour-track-labels">
                <span className="tour-track-point">
                  <span>İlk giriş</span>
                  <strong>08:42</strong>
                </span>
                <span className="tour-track-point">
                  <span>Şimdi</span>
                  <strong>17:00</strong>
                </span>
                <span className="tour-track-point">
                  <span>Hedef çıkış</span>
                  <strong>17:42</strong>
                </span>
              </div>
            </div>
          </div>
          <div className="tour-card">
            <div className="tour-card-head">
              <strong>Haftalık toplam</strong>
              <span className="tour-accent-num">%78</span>
            </div>
            <div className="tour-metric-inline">
              <span className="tour-metric">31 sa</span>
              <span className="tour-delta">/ 40 sa</span>
            </div>
            <div className="tour-kv-list">
              <div>
                <span>Önceki günlerin açığı</span>
                <strong>18 dk</strong>
              </div>
              <div>
                <span>Açığı kapatma</span>
                <strong className="tour-accent-num">18:00</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (chapterId === "plan") {
    const days = [
      { day: "Pzt", hours: "8,5 sa", done: true },
      { day: "Sal", hours: "8,5 sa", done: true },
      { day: "Çar", hours: "8,5 sa", done: true },
      { day: "Per", hours: "8,5 sa", done: true },
      { day: "Cum", hours: "6 sa", active: true },
    ];
    return (
      <div className="tour-scene" {...sceneProps}>
        <div className="tour-card">
          <div className="tour-card-head">
            <strong>Bu hafta</strong>
            <span>Hedef 40 sa</span>
          </div>
          <div className="tour-week-strip">
            {days.map((item) => (
              <div
                key={item.day}
                className="tour-week-day"
                data-active={item.active ? "true" : undefined}
              >
                <span>{item.day}</span>
                <strong>{item.hours}</strong>
              </div>
            ))}
          </div>
          <div className="tour-planner-box">
            <div className="tour-planner-chips">
              <span className="is-selected">Mesai</span>
              <span>Yarım gün</span>
              <span>İzinli</span>
            </div>
            <div className="tour-planner-calc">
              <span><strong>08:30</strong>’da girersem</span>
              <span className="tour-accent-num">14:30’da çıkarım</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (chapterId === "meals") {
    const dishes = [
      { kind: "Ana yemek", name: "Etli kuru fasulye" },
      { kind: "Vejetaryen", name: "Sebzeli güveç" },
      { kind: "Çorba", name: "Ezogelin çorba" },
      { kind: "Yanına", name: "Pirinç pilavı · Cacık" },
    ];
    return (
      <div className="tour-scene" {...sceneProps}>
        <div className="tour-card">
          <div className="tour-card-head">
            <strong>Günün menüsü</strong>
            <span className="tour-city-pill">İstanbul ▾</span>
          </div>
          <div className="tour-meal-grid">
            {dishes.map((dish) => (
              <div key={dish.kind} className="tour-meal-item">
                <span>{dish.kind}</span>
                <strong>{dish.name}</strong>
              </div>
            ))}
          </div>
          <div className="tour-meal-note">
            <img src="/pofi/pofi-meal.webp" width={44} height={44} loading="lazy" decoding="async" alt="" />
            <p>“Kuru fasulyeyle pilavı ayrı satırlara yazmışlar ama kimseyi kandıramazlar.”</p>
          </div>
        </div>
      </div>
    );
  }

  if (chapterId === "leave") {
    return (
      <div className="tour-scene" {...sceneProps}>
        <div className="tour-app-grid">
          <div className="tour-card">
            <div className="tour-card-head">
              <strong>Yıllık izin</strong>
            </div>
            <div className="tour-metric-inline">
              <span className="tour-metric">14 gün</span>
              <span className="tour-delta">Kalan izin</span>
            </div>
            <div className="tour-kv-list">
              <div>
                <span>Hak ediş</span>
                <strong>20 gün</strong>
              </div>
              <div>
                <span>Kullanılan</span>
                <strong>6 gün</strong>
              </div>
            </div>
          </div>
          <div className="tour-card tour-bridge-card">
            <div className="tour-card-head">
              <strong>İzin planla</strong>
              <span className="tour-accent-num">5 gün tatil</span>
            </div>
            <div>
              <p className="tour-bridge-dates">29 Nisan – 3 Mayıs</p>
              <p className="tour-bridge-sub">2 gün izin · 12 gün kalır</p>
            </div>
            <span className="tour-mini-pill">Mesai planına ekle</span>
          </div>
        </div>
      </div>
    );
  }

  if (chapterId === "mini") {
    return (
      <div className="tour-scene tour-scene-center" {...sceneProps}>
        <div className="tour-mini-popover">
          <div className="tour-mini-head">
            <div className="tour-mini-brand">
              <img src="/pofi-mark-256.webp" width={20} height={20} alt="" />
              <strong>Pofi Mini</strong>
            </div>
            <kbd className="tour-kbd">⌘⌥P</kbd>
          </div>
          <div className="tour-mini-main">
            <div>
              <span className="tour-mini-label">Bugünkü mesai</span>
              <strong className="tour-mini-value">7 sa 18 dk</strong>
            </div>
            <div>
              <span className="tour-mini-label">Hedef çıkış</span>
              <strong className="tour-mini-value tour-accent-num">17:42</strong>
            </div>
          </div>
          <div className="tour-kv-list">
            <div className="tour-mini-row">
              <span>Açığı kapatma</span>
              <strong>18:00</strong>
            </div>
            <div className="tour-mini-row">
              <span>Öğle</span>
              <strong>Kuru fasulye · Pilav</strong>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="tour-scene" {...sceneProps}>
      <div className="tour-alerts-stack">
        <div className="tour-card tour-alert-card">
          <div className="tour-card-head">
            <span className="tour-alert-channel">
              <img src="/pofi-mark-256.webp" width={18} height={18} alt="" />
              <span>Masaüstü bildirimi</span>
            </span>
            <span className="tour-alert-time">Şimdi</span>
          </div>
          <div className="tour-alert-content">
            <strong>Hedef çıkış yaklaşıyor</strong>
            <p>Hedef çıkış saatin 17:42. 15 dakika kaldı.</p>
          </div>
        </div>
        <div className="tour-card tour-alert-card">
          <div className="tour-card-head">
            <span className="tour-alert-channel">
              <span className="tour-telegram-cmd">/durum</span>
              <span>Telegram</span>
            </span>
            <div className="tour-telegram-cmds" aria-hidden="true">
              <span>/hafta</span>
              <span>/yemek</span>
              <span>/izin</span>
            </div>
          </div>
          <div className="tour-alert-content">
            <strong>Bugün: 7 sa 18 dk</strong>
            <p>Hedef çıkış: 17:42 · Kalan: 42 dk</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DesktopTour() {
  const stageRef = useRef<HTMLDivElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [landed, setLanded] = useState(false);
  const [fade, setFade] = useState({ start: false, end: false });

  const chapter = CHAPTERS[activeIndex];
  const isCounting = !paused && inView && !reducedMotion;

  useEffect(() => {
    setMounted(true);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || window.scrollY > 40) {
      setLanded(true);
    }
    setReducedMotion(motion.matches);
    const onMotion = () => setReducedMotion(motion.matches);
    motion.addEventListener("change", onMotion);

    const timer = window.setTimeout(() => setLanded(true), 620);
    return () => {
      motion.removeEventListener("change", onMotion);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const list = tablistRef.current;
    if (!list) return;
    const updateFade = () => {
      const maxScroll = list.scrollWidth - list.clientWidth;
      const start = maxScroll > 2 && list.scrollLeft > 2;
      const end = maxScroll > 2 && list.scrollLeft < maxScroll - 2;
      setFade((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    };
    updateFade();
    list.addEventListener("scroll", updateFade, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateFade) : null;
    ro?.observe(list);
    return () => {
      list.removeEventListener("scroll", updateFade);
      ro?.disconnect();
    };
  }, []);

  useEffect(() => {
    const list = tablistRef.current;
    const tab = tabRefs.current[activeIndex];
    if (!list || !tab || list.scrollWidth <= list.clientWidth + 1) return;
    const pad = 24;
    const left = tab.offsetLeft;
    const right = left + tab.offsetWidth;
    const viewLeft = list.scrollLeft;
    const viewRight = viewLeft + list.clientWidth;
    if (left < viewLeft + pad) {
      list.scrollTo({ left: Math.max(0, left - pad), behavior: reducedMotion ? "auto" : "smooth" });
    } else if (right > viewRight - pad) {
      list.scrollTo({ left: right - list.clientWidth + pad, behavior: reducedMotion ? "auto" : "smooth" });
    }
  }, [activeIndex, reducedMotion]);

  useEffect(() => {
    if (paused || !inView || reducedMotion) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % CHAPTERS.length);
    }, chapter.durationMs);
    return () => window.clearTimeout(timer);
  }, [activeIndex, paused, inView, reducedMotion, chapter.durationMs]);

  function selectTab(index: number) {
    setActiveIndex(index);
  }

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % CHAPTERS.length;
    else if (event.key === "ArrowLeft") next = (index + CHAPTERS.length - 1) % CHAPTERS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = CHAPTERS.length - 1;
    else return;
    event.preventDefault();
    selectTab(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div ref={stageRef} className="tour-wrap">
      <div className="tour-stage">
        <p className="tour-pofi-note" key={chapter.id}>
          {chapter.pofiNote}
        </p>
        <div
          className="tour-peek-pofi"
          data-mounted={mounted ? "true" : "false"}
          data-landed={landed ? "true" : "false"}
          aria-hidden="true"
        >
          <img src="/landing/pofi-peek.webp" width={220} height={147} loading="lazy" decoding="async" alt="" />
        </div>

        <div className="tour-desktop">
          <div className="tour-wallpaper" aria-hidden="true" />
          <div className="tour-menubar" aria-hidden="true">
            <img src="/pofi-mark-256.webp" width={14} height={14} loading="lazy" decoding="async" alt="" />
            <strong>Pofis</strong>
            <span className="tour-menubar-spacer" />
            <span className="tour-menubar-clock">17:00</span>
          </div>

          <div
            id={panelId}
            role="tabpanel"
            aria-labelledby={`tour-tab-${chapter.id}`}
            className="tour-window"
          >
            <div className="tour-window-bar" aria-hidden="true">
              <span className="tour-lights">
                <i />
                <i />
                <i />
              </span>
              <span className="tour-window-title">Pofis · {chapter.shortLabel}</span>
            </div>

            <div className="tour-window-body">
              <aside className="tour-sidebar" aria-hidden="true">
                <div className="tour-sidebar-brand">
                  pofis<span>.</span>
                </div>
                <button
                  type="button"
                  tabIndex={-1}
                  className="tour-sidebar-item"
                  data-current={chapter.id === "dayflow" || chapter.id === "mini" ? "true" : undefined}
                  onClick={() => selectTab(0)}
                >
                  Mesaim
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  className="tour-sidebar-item"
                  data-current={chapter.id === "leave" ? "true" : undefined}
                  onClick={() => selectTab(3)}
                >
                  Yıllık izin
                </button>
                <div className="tour-sidebar-item is-static">Bize Özel</div>
                <button
                  type="button"
                  tabIndex={-1}
                  className="tour-sidebar-item"
                  data-current={chapter.id === "alerts" ? "true" : undefined}
                  onClick={() => selectTab(5)}
                >
                  Bildirimler
                </button>
                <div className="tour-sidebar-divider" />
                <button
                  type="button"
                  tabIndex={-1}
                  className="tour-sidebar-item"
                  data-current={chapter.id === "meals" ? "true" : undefined}
                  onClick={() => selectTab(2)}
                >
                  Yemek menüsü
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  className="tour-sidebar-item"
                  data-current={chapter.id === "plan" ? "true" : undefined}
                  onClick={() => selectTab(1)}
                >
                  Mesai planı
                </button>
              </aside>
              <div className="tour-main">
                {CHAPTERS.map((item) => (
                  <TourScreen
                    key={item.id}
                    chapterId={item.id}
                    active={item.id === chapter.id}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="tour-dock" aria-hidden="true">
            <span className="tour-dock-app">
              <img src="/pofi-mark-256.webp" width={24} height={24} loading="lazy" decoding="async" alt="" />
              <i />
            </span>
          </div>
        </div>
      </div>

      <div className="tour-controls">
        <div
          ref={tablistRef}
          className="tour-tabs"
          role="tablist"
          aria-label={landingContent.tour.ariaLabel}
          data-fade-start={fade.start ? "true" : "false"}
          data-fade-end={fade.end ? "true" : "false"}
        >
          {CHAPTERS.map((item, index) => {
            const selected = activeIndex === index;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                id={`tour-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={panelId}
                data-counting={selected && isCounting ? "true" : undefined}
                tabIndex={selected ? 0 : -1}
                className="tour-tab"
                onClick={() => selectTab(index)}
                onKeyDown={(event) => handleTabKey(event, index)}
              >
                <StableLabel text={item.shortLabel} />
                {selected && isCounting && (
                  <span
                    key={`${item.id}-progress`}
                    className="tour-tab-progress"
                    style={{ animationDuration: `${item.durationMs}ms` }}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="tour-pause-btn"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? landingContent.tour.resumeLabel : landingContent.tour.pauseLabel}
          title={paused ? landingContent.tour.resumeLabel : landingContent.tour.pauseLabel}
        >
          {paused ? <Play size={14} strokeWidth={2} aria-hidden="true" /> : <Pause size={14} strokeWidth={2} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
