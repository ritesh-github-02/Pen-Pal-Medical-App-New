"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SlideFooter } from "./SlideFooter";
import { CaptionsPanel } from "./CaptionsPanel";
import { resolveMedicineToken } from "@/lib/token-engine";
import { buildStitchedBuffer, getSlide6Clips } from "@/lib/stitched-audio";

export interface Slide6MythTruthScreenProps {
  isSpanish?: boolean;
  medicationName?: string;
  variant?: "auto" | "desktop" | "mobile";
  revealedCards?: number[];
  onRevealedChange?: (revealed: number[]) => void;
  onNext?: () => void;
  onBack?: () => void;
  loading?: boolean;
  audioSrc?: string;
  stepId?: string;
  locale?: string;
  transcriptText?: string;
}

/** Fixed design stage, scaled to fit the tablet frame (matches reference tablet aspect 827x577 = 1.433). */
const STAGE_W = 760;
const STAGE_H = 530;

interface MythTruthItem {
  id: number;
  mythEn: string;
  mythEs: string;
  truthEn: string;
  truthEs: string;
}

const MYTHS: MythTruthItem[] = [
  {
    id: 1,
    mythEn:
      "Myth 1 - If a child gets a rash when taking [name], it means they are allergic to [name].",
    mythEs:
      "Mito 1: Si a un niño le sale un sarpullido al tomar [name], significa que es alérgico a [name].",
    truthEn:
      "Truth - A rash does not always mean an allergy. Rashes are common in kids, especially when they are sick. The underlying illness may have caused the rash.",
    truthEs:
      "Verdadero: Una erupción no siempre significa una alergia. Las erupciones son comunes en los niños, especialmente cuando están enfermos. La enfermedad subyacente puede haber causado el sarpullido.",
  },
  {
    id: 2,
    mythEn:
      "Myth 2 - If a child gets a belly ache or has diarrhea while taking [name], it means they are allergic to [name].",
    mythEs:
      "Mito 2: Si un niño tiene dolor de estómago o diarrea mientras toma [name], significa que es alérgico a [name].",
    truthEn: "Truth - Belly aches and diarrhea are common side effects of antibiotics.",
    truthEs: "Verdadero: Los dolores de estómago y la diarrea son efectos secundarios comunes de los antibióticos.",
  },
  {
    id: 3,
    mythEn: "Myth 3 - If a parent is allergic to penicillin, their child will be too.",
    mythEs: "Mito 3: Si uno de los padres es alérgico a la penicilina, su hijo también lo será.",
    truthEn: "Truth - A penicillin allergy is not passed down from a parent to child.",
    truthEs: "Verdadero: La alergia a la penicilina no se hereda de padres a hijos.",
  },
  {
    id: 4,
    mythEn: "Myth 4 - If a child has a [name] allergy, they will always have it.",
    mythEs: "Mito 4: Si un niño es alérgico a [name], lo será para siempre.",
    truthEn: "Truth - A child may outgrow their allergy to [name].",
    truthEs: "Verdadero: La alergia a [name] puede desaparecer a medida que el niño crece.",
  },
];

const TITLE_EN =
  "Why are so many kids thought to have a penicillin allergy when they don't? Click each box to reveal the truth!";
const TITLE_ES =
  "¿Por qué se cree que tantos niños tienen alergia a la penicilina cuando no la tienen? ¡Haga clic en cada casilla para descubrir la verdad!";

/** The "Myth 1 -" / "Truth -" prefixes are already shown by the status tag. */
const stripPrefix = (text: string) =>
  text
    .replace(/^(myth|mito)\s*\d+\s*[-–—:]\s*/i, "")
    .replace(/^(truth|verdadero|verdad)\s*[-–—:]\s*/i, "");

/**
 * Stacked phone layout. Declared once and reused for both the media query and
 * the explicit `variant="mobile"` mode instead of duplicating the rules.
 */
const mobileLayout = (scope: string) => `
  ${scope} {
    align-items: flex-start;
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
    background-color: #fcfdf3;
  }
  ${scope} .s6-stage {
    position: static !important;
    width: 100% !important;
    max-width: none !important;
    height: auto !important;
    min-height: 100% !important;
    border-radius: 0 !important;
    transform: none !important;
    zoom: 1 !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: space-between !important;
    padding: 14px 16px calc(12px + env(safe-area-inset-bottom, 0px)) 16px !important;
    gap: 12px !important;
    box-sizing: border-box !important;
    overflow: visible !important;
    background-color: transparent !important;
  }
  ${scope} .s6-content-wrap {
    position: static !important;
    padding: 0 !important;
    left: auto !important;
    right: auto !important;
    top: auto !important;
    bottom: auto !important;
    width: 100% !important;
    max-width: 360px !important;
    margin: 0 auto !important;
    display: flex !important;
    flex-direction: column !important;
    flex: 0 0 auto !important;
    overflow: visible !important;
  }
  ${scope} .s6-heading {
    width: 100% !important;
    font-size: 16.5px !important;
    font-weight: 600 !important;
    line-height: 1.38 !important;
    margin: 0 0 12px 0 !important;
    padding: 0 2px !important;
    text-align: left !important;
    flex: 0 0 auto !important;
  }
  ${scope} .s6-cards {
    display: flex !important;
    flex-direction: column !important;
    gap: 10px !important;
    width: 100% !important;
    flex: 0 0 auto !important;
    overflow: visible !important;
  }
  ${scope} .s6-card {
    flex: 0 0 auto !important;
    width: 100% !important;
    min-height: 48px !important;
    max-height: none !important;
    height: auto !important;
    padding: 11px 14px !important;
    gap: 8px !important;
    border-radius: 12px !important;
    box-sizing: border-box !important;
    align-items: center !important;
  }
  ${scope} .s6-card:hover {
    transform: none !important;
    zoom: 1 !important;
  }
  ${scope} .s6-card:active {
    transform: translateY(0) !important;
  }
  ${scope} .s6-card-text {
    font-size: 15px !important;
    line-height: 1.38 !important;
    overflow-wrap: break-word !important;
    word-break: normal !important;
    flex: 1 1 auto !important;
  }
  ${scope} .s6-bottom-bar {
    position: static !important;
    left: auto !important;
    right: auto !important;
    bottom: auto !important;
    height: auto !important;
    flex-direction: column !important;
    align-items: center !important;
    gap: 8px !important;
    padding: 4px 0 0 0 !important;
    flex-shrink: 0 !important;
    width: 100% !important;
    max-width: 360px !important;
    margin: 0 auto !important;
  }
  ${scope} .s6-audio-controls {
    position: static !important;
    right: auto !important;
    bottom: auto !important;
    order: 1 !important;
    margin: 0 auto !important;
  }
  ${scope} .s6-nav-center {
    position: static !important;
    left: auto !important;
    bottom: auto !important;
    order: 2 !important;
    transform: none !important;
    zoom: 1 !important;
    width: 100% !important;
    gap: 14px !important;
    justify-content: space-between !important;
  }
  ${scope} .s6-btn-nav {
    flex: 1 1 0% !important;
    height: 44px !important;
    min-height: 44px !important;
    font-size: 16px !important;
  }
  ${scope} .s6-captions-panel {
    position: static !important;
    left: auto !important;
    right: auto !important;
    bottom: auto !important;
    width: 100% !important;
    max-width: 360px !important;
    margin: 0 auto !important;
  }
`;

const SLIDE6_CSS = `
.s6-root,
.s6-root *,
.s6-root *::before,
.s6-root *::after {
  box-sizing: border-box;
}

.s6-root {
  position: relative;
  display: flex;
  flex: 1 1 0%;
  align-items: flex-start;
  justify-content: center;
  width: 100%;
  min-height: 100%;
    height: auto;
  min-height: 0;
  background-color: transparent;
  font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  overflow-x: hidden;
  overflow-y: auto;
  color: #1d2423;
}

.s6-sr-only {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}

/* Universal Focus Indicator (WCAG 2.4.7) */
.s6-root button:focus-visible,
.s6-root [tabindex="0"]:focus-visible {
  outline: 3px solid #143833 !important;
  outline-offset: 3px !important;
}

/* ---- Scale-locked desktop stage (matches Slide 5 pixel-for-pixel) ---- */
.s6-stage {
  position: relative;
  width: ${STAGE_W}px;
  min-height: ${STAGE_H}px;
  height: auto;
  flex: none;
  margin: auto 0;
  display: flex;
  flex-direction: column;
  transform-origin: center center;
  background-color: transparent;
  overflow: visible;
}

/* Content wrapper keeps heading and cards perfectly clear of bottom bar */
.s6-content-wrap {
  position: relative;
  padding: 28px 36px 0 36px;
  box-sizing: border-box;
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  overflow: visible;
}

/* 1. Question heading (AAA contrast: #1d2423 on #fafdf3 ≈ 15.8:1) */
.s6-heading {
  flex: none;
  margin: 0 0 16px;
  padding: 0px 7px;
  color: #1d2423;
  font-size: 20px;
  font-weight: 500;
  line-height: 1.35;
  letter-spacing: -0.015em;
  outline: none;
}

.s6-heading:focus-visible {
  outline: 2px dashed #143833;
  outline-offset: 4px;
  border-radius: 4px;
}

/* 2. Myth / truth cards */
.s6-cards {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  min-height: 0;
  overflow: visible;
}

.s6-card {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 64px;
  padding: 18px 26px;
  border: 1.5px solid #fdff9d;
  border-radius: 14px;
  background-color: #fdff9d;
  color: #1d2423;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  outline: none;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.12);
  transition: background-color 0.18s cubic-bezier(0.16, 1, 0.3, 1),
              border-color 0.18s cubic-bezier(0.16, 1, 0.3, 1),
              transform 0.12s ease;
}

.s6-card:hover {
  background-color: #fdff9d;
  border-color: #fdff9d;
  transform: translateY(-1px);
}

.s6-card:active {
  transform: translateY(0);
}

.s6-card:focus-visible {
  outline: 3px solid #143833;
  outline-offset: 2px;
}

/* Revealed truth (AAA contrast: #232323 on #bce3dc ≈ 12.6:1) */
.s6-card--revealed {
  background-color: #2a798a;
  border-color: #2a798a;
  color:white;
}

.s6-card--revealed:hover {
  background-color: #2a798a;
  border-color: #2a798a;
}

.s6-card-tag {
  display: none;
}

.s6-card-tag--truth {
  background-color: #144e57;
}

.s6-card-text {
  flex: 1 1 auto;
  margin: 0;
  font-size: 18px; /* INCREASED from 15px */
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
}

.s6-card-icon {
  display: none;
}




  /* ---- 4. Bottom Bar (matches Slides 2, 3, 4, 5, 8 pixel-for-pixel) ---- */
  .s6-bottom-bar {
    position: relative;
    width: 100%;
    flex: none;
    height: 74px;
    margin-top: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
    padding: 0 24px;
  }

  .s6-nav-center {
    display: flex;
    align-items: center;
    gap: 54px;
    position: absolute;
    left: 50%;
    bottom: 20px;
    transform: translateX(-50%);
  }
  .s6-btn-nav {
    border-radius: 9999px;
    font-weight: 600;
    border: 1.6px solid #3c7c87;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 38px;
    min-width: 74px;
    font-size: 15px;
    padding: 0 20px;
    transition: transform 0.1s ease, background-color 0.15s ease;
    font-family: inherit;
    user-select: none;
    touch-action: manipulation;
  }
  .s6-btn-nav:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 3px 6px rgba(0, 0, 0, 0.12); }
  .s6-btn-nav:active:not(:disabled) { transform: translateY(1px); }
  .s6-btn-nav:disabled { opacity: 0.55; cursor: not-allowed; box-shadow: none; }
  .s6-btn-back { background-color: #c6dce0; color: #142724; border-color: #3c7c87; }
  .s6-btn-back:hover:not(:disabled) { background-color: #b2cfd5; }
  .s6-btn-next { background-color: #f9fa9a; color: #142724; border-color: #3c7c87; }
  .s6-btn-next:hover:not(:disabled) { background-color: #f2f380; }

  /* Audio controls — bottom-right */
  .s6-audio-controls {
    position: absolute;
    right: 52px;
    bottom: 18px;
    display: flex;
    align-items: center;
    gap: 8px;
    color: #2b7a85;
  }
  .s6-audio-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    color: #2b7a85;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
    min-width: 40px;
    min-height: 40px;
    border-radius: 8px;
    transition: transform 0.12s ease, opacity 0.15s ease;
    font-family: inherit;
  }
  .s6-audio-btn:hover { transform: scale(1.08); opacity: 0.85; }

  /* Closed Captions Panel */
  .s6-captions-panel {
    position: relative;
    margin: 14px 52px 0;
    background: #143833;
    color: #fff;
    border: 1.5px solid #bddfd8;
    border-radius: 12px;
    padding: 10px 14px;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
    z-index: 30;
  }
  .s6-captions-tag {
    background: #fdee8e;
    color: #1a2624;
    font-size: 11px;
    font-weight: 800;
    text-transform: uppercase;
    padding: 2px 6px;
    border-radius: 4px;
    flex-shrink: 0;
    letter-spacing: 0.05em;
  }
  .s6-captions-text { font-size: 13.5px; line-height: 1.4; margin: 0; font-weight: 500; color: #fff; }

@media (max-width: 767px) {
  ${mobileLayout(".s6-root:not(.is-desktop)")}
}

${mobileLayout(".s6-root.is-mobile")}

@media (prefers-reduced-motion: reduce) {
  .s6-root *,
  .s6-root *::before,
  .s6-root *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}
`;

export function Slide6MythTruthScreen({
  isSpanish = false,
  medicationName,
  variant = "auto",
  revealedCards,
  onRevealedChange,
  onNext,
  onBack,
  loading = false,
  audioSrc,
  stepId = "slide6_myths",
  locale,
  transcriptText,
}: Slide6MythTruthScreenProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [scale, setScale] = useState(1);
  const [ownRevealed, setOwnRevealed] = useState<number[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [showCaptions, setShowCaptions] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const isEs = (locale ?? "").startsWith("es") || isSpanish;
  const activeLocale = isEs ? "es" : "en";
  const medName = medicationName?.trim();

  // Mobile detection
  useEffect(() => {
    const check = () => {
      if (variant === "mobile") setIsMobile(true);
      else if (variant === "desktop") setIsMobile(false);
      else setIsMobile(window.innerWidth < 768);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [variant]);

  // Controlled by the parent when `revealedCards` is supplied; self-managed otherwise.
  const revealed = revealedCards ?? ownRevealed;

  const text = useCallback(
    (value: string) => stripPrefix(resolveMedicineToken(value, medName || (isEs ? "la amoxicilina" : "amoxicillin"), isEs)),
    [medName, isEs]
  );

  // WCAG 2.4.3 — move reading order to the new heading.
  useEffect(() => {
    const frame = requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, []);

  // Scale-locked stage — proportionally fills desktop tablet frame (matches Slide 5)
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const update = () => {
      if (variant === "mobile" || (variant !== "desktop" && window.innerWidth < 768)) {
        setScale(1);
        return;
      }
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      const safeW = Math.max(0, w - 8);
      const safeH = Math.max(0, h - 8);
      setScale(Math.min(safeW / STAGE_W, safeH / STAGE_H));
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [variant]);

  const title = isEs ? TITLE_ES : TITLE_EN;
  const allRevealed = MYTHS.every((item) => revealed.includes(item.id));

  const plainTranscript =
    transcriptText ||
    `${title} ${MYTHS.map((item) => {
      const mLabel = isEs ? `Mito ${item.id} – ` : `Myth ${item.id} – `;
      const tLabel = isEs ? "Verdadero – " : "Truth – ";
      return `${mLabel}${text(isEs ? item.mythEs : item.mythEn)} ${tLabel}${text(isEs ? item.truthEs : item.truthEn)}`;
    }).join(" ")}`;

  const effectiveAudioSrc =
    audioSrc ||
    (isEs
      ? "/audio/exported/screen3_5_knowledge_test_es.mp3"
      : "/audio/exported/screen3_5_knowledge_test_en.mp3");

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const stitchedBufferRef = useRef<AudioBuffer | null>(null);
  const buildRequestIdRef = useRef(0);
  const pauseOffsetRef = useRef(0);
  const startedAtRef = useRef(0);

  const stopWebAudio = () => {
    try {
      if (sourceNodeRef.current) {
        sourceNodeRef.current.onended = null;
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
        sourceNodeRef.current = null;
      }
    } catch {}
  };

  useEffect(() => {
    buildRequestIdRef.current += 1;
    stitchedBufferRef.current = null;
    pauseOffsetRef.current = 0;
    stopWebAudio();
    setAudioPlaying(false);
  }, [medicationName, isEs]);

  // Sync HTML5 audio events & cleanup
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onPlay = () => setAudioPlaying(true);
    const onPause = () => setAudioPlaying(false);
    const onEnded = () => setAudioPlaying(false);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("ended", onEnded);
    return () => {
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onEnded);
      el.pause();
      try { el.currentTime = 0; } catch {}
      setAudioPlaying(false);
      stopWebAudio();
    };
  }, [effectiveAudioSrc, stepId]);

  const toggleAudio = async () => {
    const willPlay = !audioPlaying;
    setAnnouncement(
      willPlay
        ? isEs ? "Reproduciendo narración de audio" : "Audio narration playing"
        : isEs ? "Narración de audio pausada" : "Audio narration paused"
    );
    if (willPlay) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
          audioCtxRef.current = new AudioCtx();
        }
        let ctx = audioCtxRef.current;
        if (ctx.state !== "running") {
          try {
            await ctx.resume();
          } catch {
            audioCtxRef.current = new AudioCtx();
            ctx = audioCtxRef.current;
            if (ctx.state !== "running") await ctx.resume();
          }
        }
        if (!stitchedBufferRef.current) {
          const reqId = ++buildRequestIdRef.current;
          let resolvedMed = medicationName;
          if (!resolvedMed || !String(resolvedMed).trim()) {
            try {
              const cached = localStorage.getItem("penpal_progress");
              if (cached) {
                const parsed = JSON.parse(cached);
                resolvedMed = parsed?.medicationName || parsed?.screen2_naming || "";
              }
            } catch {}
          }
          const clips = getSlide6Clips(resolvedMed, isEs);
          const buffer = await buildStitchedBuffer(ctx, clips);
          if (reqId !== buildRequestIdRef.current) return;
          stitchedBufferRef.current = buffer;
          if (ctx.state !== "running") await ctx.resume();
        }
        stopWebAudio();
        const source = ctx.createBufferSource();
        source.buffer = stitchedBufferRef.current;
        source.connect(ctx.destination);
        const offset = pauseOffsetRef.current;
        source.onended = () => {
          sourceNodeRef.current = null;
          pauseOffsetRef.current = 0;
          setAudioPlaying(false);
        };
        startedAtRef.current = ctx.currentTime - offset;
        source.start(0, offset);
        sourceNodeRef.current = source;
        setAudioPlaying(true);
      } catch {
        setAudioPlaying(false);
      }
    } else {
      if (audioCtxRef.current && sourceNodeRef.current) {
        pauseOffsetRef.current = Math.max(0, audioCtxRef.current.currentTime - startedAtRef.current);
      }
      stopWebAudio();
      setAudioPlaying(false);
    }
  };

  const toggleCaptions = () => {
    const next = !showCaptions;
    setShowCaptions(next);
    setAnnouncement(
      next
        ? isEs ? "Subtítulos mostrados" : "Closed captions displayed"
        : isEs ? "Subtítulos ocultados" : "Closed captions hidden"
    );
  };

  const toggleCard = useCallback(
    (item: MythTruthItem) => {
      const isOpen = revealed.includes(item.id);
      const next = isOpen ? revealed.filter((id) => id !== item.id) : [...revealed, item.id];
      if (onRevealedChange) {
        onRevealedChange(next);
      } else {
        setOwnRevealed(next);
      }
      setAnnouncement(
        `${isEs ? `Verdad revelada para el mito ${item.id}` : `Truth revealed for myth ${item.id}`}`
      );
    },
    [revealed, onRevealedChange, isEs]
  );

  const variantClass =
    variant === "mobile" ? " is-mobile" : variant === "desktop" ? " is-desktop" : "";

  return (
    <div
      id="slide-content"
      ref={rootRef}
      className={`s6-root${variantClass}`}
      role="region"
      aria-roledescription="slide"
      aria-labelledby="s6-heading"
      lang={activeLocale}
    >
      <style dangerouslySetInnerHTML={{ __html: SLIDE6_CSS }} />

      <div className="s6-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Hidden HTML5 Audio */}
      <audio
        ref={audioRef}
        src={effectiveAudioSrc}
        preload="metadata"
        className="s6-sr-only"
        aria-hidden="true"
      />

      <div className="s6-stage" style={!isMobile ? { zoom: scale } : undefined}>
        <div className="s6-content-wrap">
          <h1 id="s6-heading" ref={headingRef} tabIndex={-1} className="s6-heading">
            {title}
          </h1>

          <div
            className="s6-cards"
            role="group"
            aria-label={isEs ? "Mitos para revelar" : "Myths to reveal"}
          >
            {MYTHS.map((item) => {
              const isOpen = revealed.includes(item.id);
              // Resolve medication token replacements
              const resolvedMyth = resolveMedicineToken(isEs ? item.mythEs : item.mythEn, medName || (isEs ? "la amoxicilina" : "amoxicillin"), isEs);
              const resolvedTruth = resolveMedicineToken(isEs ? item.truthEs : item.truthEn, medName || (isEs ? "la amoxicilina" : "amoxicillin"), isEs);
              // Strip only the leading label prefix so we can render it bold inline
              const mythBody = resolvedMyth.replace(/^(myth|mito)\s*\d+\s*[-–—:]\s*/i, "");
              const truthBody = resolvedTruth.replace(/^(truth|verdadero|verdad)\s*[-–—:]\s*/i, "");
              const statement = isOpen ? truthBody : mythBody;
              const typeLabel = isEs ? (isOpen ? "Verdadero" : `Mito ${item.id}`) : isOpen ? "Truth" : `Myth ${item.id}`;
              const inlinePrefix = isOpen
                ? (isEs ? "Verdadero – " : "Truth – ")
                : (isEs ? `Mito ${item.id} – ` : `Myth ${item.id} – `);

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`s6-card${isOpen ? " s6-card--revealed" : ""}`}
                  aria-expanded={isOpen}
                  aria-label={`${typeLabel}. ${statement} ${
                    isOpen
                      ? isEs
                        ? "Haga clic para volver a mostrar el mito."
                        : "Click to show the myth again."
                      : isEs
                        ? "Haga clic para revelar la verdad."
                        : "Click to reveal the truth."
                  }`}
                  onClick={() => toggleCard(item)}
                >
                  <span
                    className={`s6-card-tag${isOpen ? " s6-card-tag--truth" : ""}`}
                    aria-hidden="true"
                  >
                    {typeLabel}
                  </span>

                  <span className="s6-card-text"><span className="s6-card-prefix">{inlinePrefix}</span>{statement}</span>

                  <span className="s6-card-icon" aria-hidden="true">
                    {isOpen ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="3" />
                      </svg>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Closed Captions Panel */}
        

        {/* 4. Bottom Navigation & Audio Controls */}
        <footer
          className="s6-bottom-bar"
          style={{ display: "none" }}
          role="toolbar"
          aria-label={isEs ? "Controles de navegación y audio" : "Slide navigation and media controls"}
        >
          <nav className="s6-nav-center" aria-label={isEs ? "Navegación de diapositiva" : "Slide pagination"}>
            <button
              type="button"
              onClick={onBack}
              disabled={loading}
              className="s6-btn-nav s6-btn-back"
              aria-label={isEs ? "Ir a la diapositiva anterior" : "Go to previous slide"}
            >
              {isEs ? "Atrás" : "Back"}
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={loading}
              className="s6-btn-nav s6-btn-next"
              aria-label={isEs ? "Ir a la siguiente diapositiva" : "Go to next slide"}
            >
              {loading ? "..." : isEs ? "Siguiente" : "Next"}
            </button>
          </nav>

          <div className="s6-audio-controls">
            <button
              type="button"
              className="s6-audio-btn"
              onClick={toggleCaptions}
              aria-pressed={showCaptions}
              aria-label={
                showCaptions
                  ? isEs ? "Ocultar subtítulos" : "Hide closed captions"
                  : isEs ? "Mostrar subtítulos" : "Show closed captions"
              }
              title={
                showCaptions
                  ? isEs ? "Ocultar subtítulos" : "Hide closed captions"
                  : isEs ? "Mostrar subtítulos" : "Show closed captions"
              }
            >
              <svg
                width="44"
                height="40"
                viewBox="0 0 40 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M 8.5 5.5 C 5.5 5.5 4 7.2 4 11 V 20 C 4 23.8 5.5 25.5 8.5 25.5 H 12 C 13 25.5 14 26.3 14.7 27.5 L 16.5 30.5 C 17.3 31.7 18.7 31.7 19.5 30.5 L 21.3 27.5 C 22 26.3 23 25.5 24 25.5 H 31.5 C 34.5 25.5 36 23.8 36 20 V 11 C 36 7.2 34.5 5.5 31.5 5.5 Z"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill={showCaptions ? "currentColor" : "none"}
                />
                <text
                  x="20"
                  y="15.5"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={showCaptions ? "#ffffff" : "currentColor"}
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                  letterSpacing="0.3px"
                >
                  CC
                </text>
              </svg>
            </button>

            <button
              type="button"
              className="s6-audio-btn"
              onClick={toggleAudio}
              aria-pressed={audioPlaying}
              aria-label={
                audioPlaying
                  ? isEs ? "Pausar narración de audio" : "Pause audio narration"
                  : isEs ? "Reproducir narración de audio" : "Play audio narration"
              }
              title={
                audioPlaying
                  ? isEs ? "Pausar narración de audio" : "Pause audio narration"
                  : isEs ? "Reproducir narración de audio" : "Play audio narration"
              }
            >
              {audioPlaying ? (
                <svg
                  width="54"
                  height="40"
                  viewBox="0 0 50 36"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M 4.5 8.5 C 4.5 5.5 6.8 4.2 9.5 5.8 L 28 16.2 C 29.8 17.2 29.8 18.8 28 19.8 L 9.5 30.2 C 6.8 31.8 4.5 30.5 4.5 27.5 Z"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  <line x1="11.5" y1="13" x2="11.5" y2="23" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
                  <line x1="16.5" y1="13" x2="16.5" y2="23" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
                  <path d="M 33 11 C 37 13.5 37 22.5 33 25" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
                  <path d="M 38.5 6.5 C 44.5 10.5 44.5 25.5 38.5 29.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
                </svg>
              ) : (
                <svg
                  width="54"
                  height="40"
                  viewBox="0 0 50 36"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M 4.5 8.5 C 4.5 5.5 6.8 4.2 9.5 5.8 L 28 16.2 C 29.8 17.2 29.8 18.8 28 19.8 L 9.5 30.2 C 6.8 31.8 4.5 30.5 4.5 27.5 Z"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  <text
                    x="14.8"
                    y="17.2"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="currentColor"
                    fontSize="8"
                    fontWeight="700"
                    fontFamily="ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                    letterSpacing="0.1px"
                  >
                    play
                  </text>
                  <path d="M 33 11 C 37 13.5 37 22.5 33 25" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
                  <path d="M 38.5 6.5 C 44.5 10.5 44.5 25.5 38.5 29.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
        </footer>
      </div>
      {showCaptions && (
        <CaptionsPanel
          text={plainTranscript}
          onClose={() => setShowCaptions(false)}
          isSpanish={isSpanish}
        />
      )}
      <SlideFooter
        isSpanish={isEs}
        showCaptions={showCaptions}
        audioPlaying={audioPlaying}
        onToggleCaptions={toggleCaptions}
        onToggleAudio={toggleAudio}
        onBack={onBack}
        onNext={onNext}
        loading={loading}
      />
    </div>
  );
}

export default Slide6MythTruthScreen;


