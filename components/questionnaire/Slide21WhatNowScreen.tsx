"use client";


import React, { useRef, useEffect, useState } from "react";
import { SlideFooter } from "./SlideFooter";
import { CaptionsPanel } from "./CaptionsPanel";
import { resolveMedicineToken, MEDICINE_OPTIONS } from "@/lib/token-engine";
import { buildStitchedBuffer, getSlide17Clips } from "@/lib/stitched-audio";


// ============================================================================
// Constants (matches reference tablet aspect 827x577 = 1.433)
// ============================================================================
const STAGE_W = 760;
const STAGE_H = 530;


export interface Slide21WhatNowScreenProps {
  variant?: "auto" | "desktop" | "mobile";
  isSpanish?: boolean;
  medicationName?: string;
  onNext?: () => void;
  onBack?: () => void;
  loading?: boolean;
  navProps?: {
    onNext: (explicitAnswer?: any) => void;
    onBack: () => void;
    loading?: boolean;
    headingRef?: React.RefObject<HTMLHeadingElement | null>;
  };
  audioSrc?: string;
  stepId?: string;
  locale?: string;
  transcriptText?: string;
}


const BULLETS = [
  {
    en: "The test can help you learn the truth about your child’s past reaction.",
    es: "La prueba puede ayudarlo a conocer la verdad sobre la reacción pasada de su hijo.",
  },
  {
    en: "The test may help your child have more options for medicines in the future.",
    es: "La prueba puede ayudar a su hijo a recibir un mejor medicamento en el futuro.",
  },
];


const mobileLayoutCSS = (scope: string) => `
  ${scope} {
    align-items: flex-start;
    overflow-y: auto;
    background-color: #fcfdf3;
  }
  ${scope} .s21-stage {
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
    gap: 16px !important;
    box-sizing: border-box !important;
    overflow: visible !important;
    background-color: transparent !important;
  }
  ${scope} .s21-stage-body { display: contents !important; min-height: 0 !important; }
  ${scope} .s21-badge {
    position: static !important;
    min-width: 160px !important;
    height: 46px !important;
    padding: 0 22px !important;
    margin: 0 auto 0 0 !important;
    align-self: flex-start !important;
  }
  ${scope} .s21-badge-title {
    font-size: 18px !important;
  }
  ${scope} .s21-copy-block {
    position: static !important;
    width: 100% !important;
    max-width: 360px !important;
    margin: 0 auto !important;
    gap: 12px !important;
  }
  ${scope} .s21-bullets {
    gap: 12px !important;
    margin-top: 2px !important;
  }
  ${scope} .s21-heading{
  font-size: 18px !important;
    line-height: 1.4 !important;
  }
  ${scope} .s21-bullet {
    font-size: 18px !important;
    line-height: 1.4 !important;
  }
  ${scope} .s21-figure {
    position: relative !important;
    left: auto !important;
    top: auto !important;
    width: fit-content !important;
    max-width: 320px !important;
    height: auto !important;
    line-height: 0 !important;
    margin: 0 auto !important;
  }
  ${scope} .s21-bottle-label {
    left: 82.6%;
    top: 71.3%;
    width: 9.5%;
    height: 10%;
    font-size: 4.5px;
  }
  ${scope} .s21-bottle-label.is-long {
    font-size: 4px;
    line-height: 1.05;
  }
  ${scope} .s21-bottom-bar {
    position: static !important;
    height: auto !important;
    flex-direction: column !important;
    align-items: center !important;
    gap: 8px !important;
    padding: 4px 0 0 0 !important;
    width: 100% !important;
    max-width: 360px !important;
  }
  ${scope} .s21-audio-controls { position: static !important; order: 1 !important; margin: 0 auto !important; }
  ${scope} .s21-nav-center { position: static !important; order: 2 !important; transform: none !important;
    zoom: 1 !important; width: 100% !important; gap: 14px !important; justify-content: space-between !important; }
  ${scope} .s21-btn-nav { flex: 1 1 0% !important; height: 44px !important; min-height: 44px !important; font-size: 16px !important; }
  ${scope} .s21-captions-panel { position: static !important; width: 100% !important; max-width: 360px !important; margin: 0 auto !important; bottom: auto !important; }
`;


const SLIDE21_CSS = `
  .s21-root button:focus-visible,
  .s21-root [tabindex="0"]:focus-visible {
    outline: 3px solid #143833 !important;
    outline-offset: 2px !important;
  }
  .s21-badge-title:focus, .s21-badge-title:focus-visible { outline: none !important; }


  .s21-root, .s21-root *, .s21-root *::before, .s21-root *::after { box-sizing: border-box; }


  .s21-root {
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


  .s21-stage {
    position: relative;
    width: ${STAGE_W}px;
    min-height: ${STAGE_H}px;
    height: auto;
    flex: none;
    transform-origin: center center;
    background-color: transparent;
    margin: auto 0;
    display: flex;
    flex-direction: column;
    overflow: visible;
  }
  .s21-stage-body {
    position: relative;
    min-height: 446px;
    flex: 1 0 auto;
  }


  /* ---- 1. Top-Left Yellow Pill Badge "What Now?" ---- */
  .s21-badge {
    position: absolute;
    left: 68px;
    top: 40px;
    min-width: 170px;
    height: 52px;
    padding: 0 26px;
    background-color: #feff9f;
    border: 2px solid #2b7a85;
    border-radius: 9999px;
    box-shadow: 0 3px 6px rgba(35, 111, 122, 0.22);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    z-index: 5;
  }
  .s21-badge-title {
    margin: 0;
    font-size: 21px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.015em;
    white-space: nowrap;
    color: #1d2423;
    outline: none;
  }


  /* ---- 2. Intro Copy & 2 Bullets ---- */
  .s21-copy-block {
    position: absolute;
    left: 72px;
    top: 108px;
    width: 616px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    z-index: 5;
  }
  .s21-heading,
  .s21-bullet {
    font-size: 19.5px;
    line-height: 1.42;
    font-weight: 500;
    color: #1d2423;
    letter-spacing: -0.01em;
    text-align: left;
  }
  .s21-heading {
    margin: 0;
  }
  .s21-bullets {
    margin: 2px 0 0 0;
    padding-left: 28px;
    list-style: disc;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .s21-bullet::marker {
    color: #1d2423;
  }


  /* ---- 3. Doctor Consultation Illustration ---- */
  .s21-figure {
    position: absolute;
    left: 211px;
    top: 263px;
    width: 360px;
    height: auto;
    line-height: 0;
    margin: 0;
    z-index: 5;
    user-select: none;
    pointer-events: none;
  }
  .s21-image {
    width: 100%;
    height: auto;
    display: block;
  }
  .s21-bottle-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    user-select: none;
  }
  /* Mobile bottle label style */
  @media (max-width: 767px) {
    .s21-bottle-svg {
      top: 0;
      left: 0;
    }
  }
  /* Desktop & Tablet bottle label style */
  @media (min-width: 768px) {
    .s21-bottle-svg {
      top: 0;
      left: 0;
    }
  }


  /* ---- Captions Drawer ---- */
  .s21-captions-panel {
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
  .s21-captions-tag {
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
  .s21-captions-text { font-size: 13.5px; line-height: 1.4; margin: 0; font-weight: 500; color: #fff; }


  /* ---- 4. Unified Bottom Bar ---- */
  .s21-bottom-bar {
    position: relative;
    width: 100%;
    flex: none;
    margin-top: 10px;
    height: 74px;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .s21-nav-center {
    position: absolute;
    left: 50%;
    bottom: 20px;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 54px;
  }
  .s21-btn-nav {
    height: 38px;
    min-width: 74px;
    padding: 0 20px;
    border-radius: 9999px;
    font-family: inherit;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1.6px solid #3c7c87;
    transition: background-color 0.15s ease, transform 0.1s ease, opacity 0.15s ease;
    color: #182728;
  }
  .s21-btn-nav:active:not(:disabled) { transform: scale(0.97); }
  .s21-btn-back { background-color: #c6dce0; }
  .s21-btn-back:hover:not(:disabled) { background-color: #b4d1d6; }
  .s21-btn-next { background-color: #f9fa9a; }
  .s21-btn-next:hover:not(:disabled) { background-color: #f5f77a; }
  .s21-btn-nav:disabled { opacity: 0.48; cursor: not-allowed; }


  .s21-audio-controls {
    position: absolute;
    right: 52px;
    bottom: 18px;
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .s21-icon-btn {
    background: transparent;
    border: none;
    padding: 4px;
    margin: 0;
    min-width: 40px;
    min-height: 40px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #2b7a85;
    border-radius: 8px;
    transition: transform 0.12s ease, opacity 0.15s ease;
  }
  .s21-icon-btn:hover { opacity: 0.82; transform: scale(1.04); }
  .s21-icon-btn:active { transform: scale(0.95); }
  .s21-icon-btn[aria-pressed="true"] { background-color: transparent; }


  ${mobileLayoutCSS(".s21-root.is-mobile")}
  @media (max-width: 767px) {
    ${mobileLayoutCSS(".s21-root:not(.is-desktop)")}
  }
`;


export function Slide21WhatNowScreen({
  variant = "auto",
  isSpanish = false,
  medicationName,
  onNext,
  onBack,
  loading = false,
  navProps,
  audioSrc,
  stepId,
  locale,
  transcriptText,
}: Slide21WhatNowScreenProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);


  const [scale, setScale] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [captionsOpen, setCaptionsOpen] = useState(false);


  // Scale-locked desktop stage
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        setScale(Math.min(Math.max(0, w - 8) / STAGE_W, Math.max(0, h - 8) / STAGE_H));
      }
    };
    update();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);


  useEffect(() => {
    const timer = setTimeout(() => headingRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, []);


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
    setIsPlaying(false);
  }, [medicationName, isSpanish]);


  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      stopWebAudio();
    };
  }, []);


  const localizedMedName = isSpanish && medicationName
    ? (MEDICINE_OPTIONS.find((m) => m.value.toLowerCase() === medicationName.trim().toLowerCase())?.labelEs.replace(/"/g, "") || medicationName)
    : medicationName;


  const rawTitle = isSpanish
    ? "Si su hijo se sometió a pruebas formales de alergia a [name], aquí tiene dos razones para considerar hacer las pruebas de alergia ahora."
    : "If your child was not given formal [name] allergy testing, here are two reasons to consider allergy testing now.";


  const titleText = resolveMedicineToken(rawTitle, localizedMedName, isSpanish);
  const bottleLabelText = resolveMedicineToken("[name]", localizedMedName, isSpanish);


  const effectiveAudioSrc =
    audioSrc ||
    (isSpanish ? "/audio/es/step-21.mp3" : "/audio/en/step-21.mp3");


  const effectiveTranscript =
    transcriptText ||
    (isSpanish
      ? `¿Y ahora? ${titleText}`
      : `What Now? ${titleText}`);


  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    pauseOffsetRef.current = 0;
    stopWebAudio();
    setIsPlaying(false);
  };


  const handleTogglePlay = async () => {
    if (isPlaying) {
      if (audioCtxRef.current && sourceNodeRef.current) {
        pauseOffsetRef.current = Math.max(0, audioCtxRef.current.currentTime - startedAtRef.current);
      }
      stopWebAudio();
      setIsPlaying(false);
      return;
    }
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
          const clips = getSlide17Clips(resolvedMed, isSpanish);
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
        setIsPlaying(false);
      };
      startedAtRef.current = ctx.currentTime - offset;
      source.start(0, offset);
      sourceNodeRef.current = source;
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };


  const handleNext = () => {
    stopAudio();
    if (onNext) onNext();
    else navProps?.onNext();
  };


  const handleBack = () => {
    stopAudio();
    if (onBack) onBack();
    else navProps?.onBack();
  };


  const isLoading = loading || navProps?.loading || false;


  const variantClass =
    variant === "mobile"
      ? " is-mobile"
      : variant === "desktop"
        ? " is-desktop"
        : "";


  return (
    <div id="slide-content" ref={rootRef} className={`s21-root${variantClass}`} data-step-id={stepId || "slide21_what_now"}>
      <style>{SLIDE21_CSS}</style>


      <audio
        ref={audioRef}
        src={effectiveAudioSrc}
        preload="none"
        onEnded={() => setIsPlaying(false)}
      />


      <div
        className="s21-stage"
        style={variant === "mobile" ? undefined : { zoom: scale }}
      >
        <div className="s21-stage-body">
        {/* 1. Yellow Pill Badge "What Now?" */}
        <div className="s21-badge">
          <h2
            ref={headingRef}
            tabIndex={-1}
            id="slide21-title"
            className="s21-badge-title"
          >
            {isSpanish ? "¿Y ahora?" : "What Now?"}
          </h2>
        </div>


        {/* 2. Intro Copy & 2 Bullets */}
        <div className="s21-copy-block">
          <h1 className="s21-heading">{titleText}</h1>


          <ul className="s21-bullets" aria-label={titleText}>
            {BULLETS.map((b) => {
              const text = resolveMedicineToken(
                isSpanish ? b.es : b.en,
                medicationName,
                isSpanish
              );
              return (
                <li key={b.en} className="s21-bullet">
                  {text}
                </li>
              );
            })}
          </ul>
        </div>


        {/* 3. Doctor Consultation Illustration */}
        <figure className="s21-figure" aria-hidden="true">
          <img
            src="/images/s21.png"
            alt={
              isSpanish
                ? "Madre e hija consultando con la pediatra sobre las pruebas de alergia"
                : "Mother and daughter consulting with pediatrician about allergy testing"
            }
            className="s21-image"
            draggable={false}
          />
          <svg
            className="s21-bottle-svg"
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect
              x="828"
              y="371"
              width="93"
              height="44"
              rx="4"
              fill="#fcebe3"
            />
            {(() => {
              const words = bottleLabelText.trim().split(/\s+/);
              const isTwoLine = bottleLabelText.length > 12 && words.length > 1;
              const mid = Math.ceil(words.length / 2);
              const line1 = isTwoLine ? words.slice(0, mid).join(" ") : bottleLabelText;
              const line2 = isTwoLine ? words.slice(mid).join(" ") : "";
              return (
                <text
                  x="874.5"
                  y="395"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#2b2b2b"
                  fontSize={isTwoLine ? "14" : bottleLabelText.length > 10 ? "14" : "16"}
                  fontWeight="700"
                  fontFamily="ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                >
                  {isTwoLine ? (
                    <>
                      <tspan x="874.5" dy="-0.55em">{line1}</tspan>
                      <tspan x="874.5" dy="1.15em">{line2}</tspan>
                    </>
                  ) : (
                    bottleLabelText
                  )}
                </text>
              );
            })()}
          </svg>
        </figure>


        {/* Captions Drawer */}
        </div>


       


        {/* 4. Unified Bottom Bar */}
        <div className="s21-bottom-bar" style={{ display: "none" }}>
          <div className="s21-nav-center">
            <button
              type="button"
              onClick={handleBack}
              disabled={isLoading}
              className="s21-btn-nav s21-btn-back"
              aria-label={isSpanish ? "Atrás" : "Back"}
            >
              {isSpanish ? "Atrás" : "Back"}
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={isLoading}
              className="s21-btn-nav s21-btn-next"
              aria-label={isSpanish ? "Siguiente" : "Next"}
            >
              {isSpanish ? "Siguiente" : "Next"}
            </button>
          </div>


          <div className="s21-audio-controls">
            <button
              type="button"
              onClick={() => setCaptionsOpen((v) => !v)}
              aria-pressed={captionsOpen}
              aria-label={
                captionsOpen
                  ? isSpanish ? "Ocultar subtítulos" : "Hide captions"
                  : isSpanish ? "Mostrar subtítulos" : "Show captions"
              }
              title={isSpanish ? "Subtítulos (CC)" : "Closed Captions (CC)"}
              className="s21-icon-btn"
            >
              <svg width="36" height="34" viewBox="0 0 42 40" fill="none" aria-hidden="true">
                <path
                  d="M9 5H33C36.3137 5 39 7.68629 39 11V25C39 28.3137 36.3137 31 33 31H26.2L21 36.2L15.8 31H9C5.68629 31 3 28.3137 3 25V11C3 7.68629 5.68629 5 9 5Z"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                  fill={captionsOpen ? "currentColor" : "none"}
                />
                <text
                  x="21"
                  y="23"
                  textAnchor="middle"
                  fill={captionsOpen ? "#ffffff" : "currentColor"}
                  fontSize="14.5"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, Inter, sans-serif"
                  letterSpacing="0.5"
                >
                  CC
                </text>
              </svg>
            </button>


            <button
              type="button"
              onClick={handleTogglePlay}
              aria-pressed={isPlaying}
              aria-label={
                isPlaying
                  ? isSpanish ? "Pausar narración" : "Pause narration"
                  : isSpanish ? "Reproducir narración" : "Play narration"
              }
              title={isPlaying ? (isSpanish ? "Pausar" : "Pause") : (isSpanish ? "Reproducir" : "Play")}
              className="s21-icon-btn"
            >
              <svg width="44" height="36" viewBox="0 0 54 44" fill="none" aria-hidden="true">
                <path
                  d="M6 8.2C6 5.8 8.6 4.3 10.7 5.6L33.5 19.4C35.5 20.6 35.5 23.4 33.5 24.6L10.7 38.4C8.6 39.7 6 38.2 6 35.8V8.2Z"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinejoin="round"
                />
                <text
                  x="17.5"
                  y="25.2"
                  textAnchor="middle"
                  fill="currentColor"
                  fontSize="10.5"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, Inter, sans-serif"
                >
                  {isPlaying ? "stop" : "play"}
                </text>
                <path d="M38.5 13.5C41.8 16.5 41.8 27.5 38.5 30.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
                <path d="M43 9.5C48 14.5 48 29.5 43 34.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
                <path d="M47.5 6C53.5 12.8 53.5 31.2 47.5 38" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      {captionsOpen && (
        <CaptionsPanel
          text={effectiveTranscript}
          onClose={() => setCaptionsOpen(false)}
          isSpanish={isSpanish}
        />
      )}
      <SlideFooter
        isSpanish={isSpanish}
        showCaptions={captionsOpen}
        audioPlaying={isPlaying}
        onToggleCaptions={() => setCaptionsOpen((v) => !v)}
        onToggleAudio={handleTogglePlay}
        onBack={handleBack}
        onNext={handleNext}
        loading={isLoading}
      />
    </div>
  );
}


export default Slide21WhatNowScreen;




