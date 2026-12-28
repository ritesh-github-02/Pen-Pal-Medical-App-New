"use client";


import React, { useState, useRef, useEffect } from "react";
import { SlideFooter } from "./SlideFooter";
import { CaptionsPanel } from "./CaptionsPanel";
import { resolveMedicineToken } from "@/lib/token-engine";
import { buildStitchedBuffer, getSlide5Clips } from "@/lib/stitched-audio";


// ============================================================================
// Types & Interfaces
// ============================================================================
export interface Slide5PrevalenceScreenProps {
  isSpanish?: boolean;
  medicationName?: string;
  variant?: "auto" | "desktop" | "mobile";
  onNext?: () => void;
  onBack?: () => void;
  loading?: boolean;
  audioSrc?: string;
  stepId?: string;
  locale?: string;
  transcriptText?: string;
}


// ============================================================================
// Constants (matches reference tablet aspect 827x577 = 1.433)
// ============================================================================
const STAGE_W = 760;
const STAGE_H = 530;


// ============================================================================
// Shared Mobile Layout CSS
// ============================================================================
const mobileLayoutCSS = (scope: string) => `
  ${scope} {
    align-items: flex-start;
    overflow-y: auto;
    background-color: #fcfdf3;
  }
  ${scope} .s5-stage {
    position: static !important;
    width: 100% !important;
    height: auto !important;
    min-height: 100% !important;
    border-radius: 0 !important;
    transform: none !important;
    zoom: 1 !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: space-between !important;
    padding: 14px 16px calc(10px + env(safe-area-inset-bottom, 0px)) 16px !important;
    gap: 12px !important;
    box-sizing: border-box !important;
    overflow: visible !important;
    background-color: transparent !important;
  }
  ${scope} .s5-stage-body { display: contents !important; min-height: 0 !important; }
  ${scope} .s5-badge {
    position: static !important;
    min-width: 190px !important;
    height: 48px !important;
    padding: 0 24px !important;
    border-radius: 9999px !important;
    align-self: flex-start !important;
    margin: 0 auto 0 0 !important;
    flex-shrink: 0 !important;
  }
  ${scope} .s5-badge-title {
    font-size: 20px !important;
  }
  ${scope} .s5-text-wrap {
    position: static !important;
    width: 100% !important;
    max-width: 340px !important;
    margin: 0 auto !important;
    padding: 0 4px !important;
    flex-shrink: 0 !important;
  }
  ${scope} .s5-heading {
    font-size: 19px !important;
    line-height: 1.48 !important;
    text-align: left !important;
  }
  ${scope} .s5-bold {
    font-size: 24px !important;
  }
  ${scope} .s5-nurse {
    position: static !important;
    width: 152px !important;
    height: 215px !important;
    margin: -6px auto !important;
    flex-shrink: 0 !important;
  }
  ${scope} .s5-bottom-bar {
    position: static !important;
    height: auto !important;
    flex-direction: column !important;
    align-items: center !important;
    gap: 8px !important;
    padding: 4px 0 0 0 !important;
    flex-shrink: 0 !important;
    width: 100% !important;
    max-width: 360px !important;
  }
  ${scope} .s5-audio-controls {
    position: static !important;
    order: 1 !important;
    margin: 0 auto !important;
  }
  ${scope} .s5-nav-center {
    position: static !important;
    order: 2 !important;
    transform: none !important;
    zoom: 1 !important;
    width: 100% !important;
    gap: 14px !important;
    justify-content: space-between !important;
  }
  ${scope} .s5-btn-nav {
    flex: 1 1 0% !important;
    height: 44px !important;
    min-height: 44px !important;
    font-size: 16px !important;
  }
  ${scope} .s5-captions-panel {
    position: static !important;
    width: 100% !important;
    max-width: 360px !important;
    bottom: auto !important;
  }
`;


// ============================================================================
// Styles
// ============================================================================
const SLIDE5_CSS = `
  .s5-sr-only {
    position: absolute !important;
    width: 1px !important; height: 1px !important;
    padding: 0 !important; margin: -1px !important;
    overflow: hidden !important; clip: rect(0, 0, 0, 0) !important;
    white-space: nowrap !important; border: 0 !important;
  }
  .s5-root button:focus-visible,
  .s5-root [tabindex="0"]:focus-visible {
    outline: 3px solid #143833 !important;
    outline-offset: 3px !important;
  }
  .s5-heading:focus, .s5-heading:focus-visible { outline: none !important; }


  .s5-root,
  .s5-root *,
  .s5-root *::before,
  .s5-root *::after {
    box-sizing: border-box;
  }


  /* ---- Root ---- */
  .s5-root {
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


  /* ---- Scale-locked desktop stage ---- */
  .s5-stage {
    position: relative;
    width: ${STAGE_W}px;
    min-height: ${STAGE_H}px;
    height: auto;
    flex: none;
    transform-origin: top center;
    background-color: transparent;
    margin: auto 0;
    display: flex;
    flex-direction: column;
    overflow: visible;
  }
  .s5-stage-body {
    position: relative;
    min-height: 446px;
    flex: 1 0 auto;
  }


  /* ---- 1. "Did You Know?" Yellow Pill Badge — top-left ---- */
  .s5-badge {
    position: absolute;
    left: 71px;
    top: 48px;
    min-width: 224px;
    height: 60px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0 28px;
    background-color: #feff9f;
    border: 2px solid #2b7a85;
    border-radius: 9999px;
    box-shadow: 0 3px 6px rgba(35, 111, 122, 0.22);
    text-align: center;
    z-index: 6;
  }
  .s5-badge-title {
    margin: 0;
    font-size: 24px;
    line-height: 1.2;
    font-weight: 700;
    letter-spacing: -0.01em;
    color: #1a1f1e;
    white-space: nowrap;
  }


  /* ---- 2. Statement Text — left column ---- */
  .s5-text-wrap {
    position: absolute;
    left: 76px;
    top: 158px;
    width: 382px;
    margin: 0;
    padding: 0;
    z-index: 5;
  }
  .s5-heading {
    margin: 0;
    padding: 0;
    font-size: 23px;
    line-height: 1.52;
    font-weight: 500;
    color: #1d2423;
    letter-spacing: -0.01em;
    text-align: left;
    outline: none;
  }
  .s5-bold {
    font-size: 28px;
    font-weight: 600;
    line-height: 1;
    color: #1d2423;
  }


  /* ---- 3. Nurse Anna holding pink bottle — right side ---- */
  .s5-nurse {
    position: absolute;
    left: 527px;
    top: 86px;
    width: 144px;
    height: 332px;
    pointer-events: none;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: center;
    user-select: none;
    -webkit-user-drag: none;
  }
  .s5-nurse-img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
    user-select: none;
  }


  /* ---- 4. Bottom Bar (matches Slides 2, 3 & 4 pixel-for-pixel) ---- */
  .s5-bottom-bar {
    position: relative;
    width: 100%;
    flex: none;
    margin-top: 10px;
    height: 74px;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
    padding: 0 24px;
  }


  .s5-nav-center {
    display: flex;
    align-items: center;
    gap: 54px;
    position: absolute;
    left: 50%;
    bottom: 20px;
    transform: translateX(-50%);
  }
  .s5-btn-nav {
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
  .s5-btn-nav:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 3px 6px rgba(0, 0, 0, 0.12); }
  .s5-btn-nav:active:not(:disabled) { transform: translateY(1px); }
  .s5-btn-nav:disabled { opacity: 0.55; cursor: not-allowed; box-shadow: none; }
  .s5-btn-back { background-color: #c6dce0; color: #142724; border-color: #3c7c87; }
  .s5-btn-back:hover:not(:disabled) { background-color: #b2cfd5; }
  .s5-btn-next { background-color: #f9fa9a; color: #142724; border-color: #3c7c87; }
  .s5-btn-next:hover:not(:disabled) { background-color: #f2f380; }


  /* Audio controls — bottom-right */
  .s5-audio-controls {
    position: absolute;
    right: 52px;
    bottom: 18px;
    display: flex;
    align-items: center;
    gap: 8px;
    color: #2b7a85;
  }
  .s5-audio-btn {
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
  .s5-audio-btn:hover { transform: scale(1.08); opacity: 0.85; }


  /* Closed Captions Panel */
  .s5-captions-panel {
    position: relative;
    margin: 14px 52px 0;
    background: #143833;
    color: #fff;
    border: 1.5px solid #bddfd8;
    border-radius: 12px;
    padding: 8px 14px;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
    z-index: 30;
  }
  .s5-captions-tag {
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
  .s5-captions-text { font-size: 13.5px; line-height: 1.4; margin: 0; font-weight: 500; color: #fff; }


  /* ================================================================
     MOBILE LAYOUT  (is-mobile class  OR  ≤767px viewport)
     ================================================================ */
  @media (max-width: 767px) {
    ${mobileLayoutCSS(".s5-root:not(.is-desktop)")}
  }
  ${mobileLayoutCSS(".s5-root.is-mobile")}


  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
    }
  }
`;


// ============================================================================
// Main Component: Slide5PrevalenceScreen
// ============================================================================
export function Slide5PrevalenceScreen({
  isSpanish = false,
  medicationName,
  variant = "auto",
  onNext,
  onBack,
  loading = false,
  audioSrc,
  stepId = "slide5_prevalence",
  locale,
  transcriptText,
}: Slide5PrevalenceScreenProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);


  const [scale, setScale] = useState<number>(1);
  const [audioPlaying, setAudioPlaying] = useState<boolean>(false);
  const [showCaptions, setShowCaptions] = useState<boolean>(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>("");


  const isEs = (locale ?? "").startsWith("es") || isSpanish;
  const isMobile = variant === "mobile";
  const isDesktop = variant === "desktop";
  const variantClass = isMobile ? " is-mobile" : isDesktop ? " is-desktop" : "";


  // Focus heading on mount (WCAG 2.4.3)
  useEffect(() => {
    const timer = setTimeout(() => headingRef.current?.focus({ preventScroll: true }), 50);
    return () => clearTimeout(timer);
  }, []);


  // Scale-locked stage — proportionally fills desktop tablet frame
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
      setScale(Math.min(1, safeW / STAGE_W, Math.max(0, safeH - 60) / STAGE_H));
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


  // Escape dismisses captions (WCAG 1.4.13)
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && showCaptions) {
        setShowCaptions(false);
        setLiveAnnouncement(isEs ? "Subtítulos ocultados" : "Closed captions dismissed");
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [showCaptions, isEs]);


  const rawMed =
    medicationName && medicationName.trim()
      ? medicationName.trim()
      : isEs
        ? "la amoxicilina"
        : "amoxicillin";
  const medName = resolveMedicineToken(rawMed, rawMed, isEs);
  const article = /^[aeiou]/i.test(medName) ? "an" : "a";


  const titleEnglish = (
    <>
      Most people who think they are allergic to penicillin can safely take it. Out of{" "}
      <strong className="s5-bold">100</strong> kids with {article} {medName} allergy,{" "}
      <strong className="s5-bold">95</strong> can take {medName} without having a reaction.
    </>
  );


  const titleSpanish = (
    <>
      La mayoría de las personas que creen que son alérgicas a la penicilina pueden tomarla sin problemas. De cada{" "}
      <strong className="s5-bold">100</strong> niños con alergia a {medName},{" "}
      <strong className="s5-bold">95</strong> pueden tomarla sin tener una reacción.
    </>
  );


  const effectiveTranscript =
    transcriptText ||
    (isEs
      ? `¿Sabía que? La mayoría de las personas que creen que son alérgicas a la penicilina pueden tomarla sin problemas. De cada 100 niños con alergia a ${medName}, 95 pueden tomarla sin tener una reacción.`
      : `Did You Know? Most people who think they are allergic to penicillin can safely take it. Out of 100 kids with ${article} ${medName} allergy, 95 can take ${medName} without having a reaction.`);


  const effectiveAudioSrc =
    audioSrc ||
    (isEs ? "/audio/exported/screen2_statistics_es.mp3" : "/audio/exported/screen2_statistics_en.mp3");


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


  // Sync audio element events & clean up on unmount / step change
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
    setLiveAnnouncement(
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
          const clips = getSlide5Clips(resolvedMed, isEs);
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
    setLiveAnnouncement(
      next
        ? isEs ? "Subtítulos mostrados" : "Closed captions displayed"
        : isEs ? "Subtítulos ocultados" : "Closed captions hidden"
    );
  };


  return (
    <div
      id="slide-content"
      ref={rootRef}
      className={`s5-root${variantClass}`}
      role="region"
      aria-roledescription="slide"
      aria-labelledby="slide5-heading"
      lang={isEs ? "es" : "en"}
    >
      <style dangerouslySetInnerHTML={{ __html: SLIDE5_CSS }} />


      {/* Screen Reader Live Region */}
      <div className="s5-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>


      {/* Hidden HTML5 Audio */}
      <audio
        ref={audioRef}
        src={effectiveAudioSrc}
        preload="metadata"
        className="s5-sr-only"
        aria-hidden="true"
      />


      {/* ── Scale-locked desktop stage ── */}
      <div
        className="s5-stage"
        style={!isMobile ? { zoom: scale } : undefined}
      >
        <div className="s5-stage-body">
        {/* 1. "Did You Know?" Yellow Pill Badge */}
        <div className="s5-badge" aria-hidden="true">
          <span className="s5-badge-title">
            {isEs ? "¿Sabía que?" : "Did You Know?"}
          </span>
        </div>


        {/* 2. Statement Text */}
        <div className="s5-text-wrap">
          <h1
            id="slide5-heading"
            ref={headingRef}
            className="s5-heading"
            tabIndex={-1}
          >
            <span className="s5-sr-only">
              {isEs ? "¿Sabía que? " : "Did You Know? "}
            </span>
            {isEs ? titleSpanish : titleEnglish}
          </h1>
        </div>


        {/* 3. Nurse Anna holding pink bottle */}
        <div className="s5-nurse" aria-hidden="true">
          <img
            src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/images/Slide5anna.png`}
            alt=""
            className="s5-nurse-img"
            draggable={false}
          />
        </div>


        </div>


        {/* Closed Captions Panel */}
       


        {/* 4. Bottom Navigation & Audio Controls */}
        <footer
          className="s5-bottom-bar"
          style={{ display: "none" }}
          role="toolbar"
          aria-label={isEs ? "Controles de navegación y audio" : "Slide navigation and media controls"}
        >
          <nav className="s5-nav-center" aria-label={isEs ? "Navegación de diapositiva" : "Slide pagination"}>
            <button
              type="button"
              onClick={onBack}
              disabled={loading}
              className="s5-btn-nav s5-btn-back"
              aria-label={isEs ? "Ir a la diapositiva anterior" : "Go to previous slide"}
            >
              {isEs ? "Atrás" : "Back"}
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={loading}
              className="s5-btn-nav s5-btn-next"
              aria-label={isEs ? "Ir a la siguiente diapositiva" : "Go to next slide"}
            >
              {loading ? "..." : isEs ? "Siguiente" : "Next"}
            </button>
          </nav>


          <div className="s5-audio-controls">
            <button
              type="button"
              className="s5-audio-btn"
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
              className="s5-audio-btn"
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
          text={effectiveTranscript}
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


export default Slide5PrevalenceScreen;




