"use client";

import React, { useRef, useEffect, useState } from "react";
import { SlideFooter } from "./SlideFooter";
import { CaptionsPanel } from "./CaptionsPanel";
import { resolveMedicineToken } from "@/lib/token-engine";
import { buildStitchedBuffer, getSlide19Clips } from "@/lib/stitched-audio";

export interface LikelihoodOption {
  value: string;
  labelEn: string;
  labelEs: string;
}

export const LIKELIHOOD_OPTIONS: LikelihoodOption[] = [
  {
    value: "extremely_likely",
    labelEn: "Extremely likely",
    labelEs: "Muy probable",
  },
  {
    value: "likely",
    labelEn: "Likely",
    labelEs: "Probable",
  },
  {
    value: "unsure",
    labelEn: "Unsure",
    labelEs: "No estoy seguro/a",
  },
  {
    value: "unlikely",
    labelEn: "Unlikely",
    labelEs: "Improbable",
  },
  {
    value: "extremely_unlikely",
    labelEn: "Extremely unlikely",
    labelEs: "Muy improbable",
  },
];

function isLikelihoodSelected(optValue: string, currentSelected?: string): boolean {
  if (!currentSelected) return false;
  const s = currentSelected.trim().toLowerCase();
  if (s === optValue) return true;
  if (optValue === "extremely_likely" && (s === "extremely likely" || s === "extremadamente probable" || s === "muy probable")) return true;
  if (optValue === "likely" && (s === "likely" || s === "probable")) return true;
  if (optValue === "unsure" && (s === "unsure" || s === "no estoy seguro/a")) return true;
  if (optValue === "unlikely" && (s === "unlikely" || s === "poco probable" || s === "improbable")) return true;
  if (optValue === "extremely_unlikely" && (s === "extremely unlikely" || s === "extremadamente improbable" || s === "muy improbable")) return true;
  return false;
}

export interface Slide17bLikelihoodScreenProps {
  variant?: "auto" | "desktop" | "mobile";
  isSpanish?: boolean;
  medicationName?: string;
  selected?: string;
  onSelect?: (val: string) => void;
  onNext?: (explicitAnswer?: string) => void;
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

const SLIDE17B_CSS = `
  .s17b-root,
  .s17b-root *,
  .s17b-root *::before,
  .s17b-root *::after {
    box-sizing: border-box;
  }

  .s17b-root {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    width: 100%;
    min-height: 100%;
    background-color: transparent;
    font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #1d2423;
    overflow-x: hidden;
    overflow-y: auto;
  }

  .s17b-root button:focus-visible,
  .s17b-root [tabindex="0"]:focus-visible {
    outline: 3px solid #143833;
    outline-offset: 2px;
  }

  /* ---- Main Container ---- */
  .s17b-content {
    flex: 1 0 auto;
    width: 100%;
    max-width: 760px;
    margin: 0 auto;
    padding: clamp(24px, 6vw, 44px) clamp(16px, 4vw, 32px) clamp(32px, 5vw, 56px);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(16px, 3vw, 26px);
  }

  /* ---- 1. Top Yellow Banner (Question Title) ---- */
  .s17b-banner {
    width: 100%;
    max-width: 546px;
    padding: 12px 26px;
    background-color: #feff9f;
    border: 2px solid #2b7a85;
    border-radius: 16px;
    box-shadow: 0 3px 6px rgba(35, 111, 122, 0.22);
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  .s17b-banner-title {
    margin: 0;
    font-size: clamp(17.5px, 2.2vw, 19.5px);
    font-weight: 700;
    line-height: 1.32;
    letter-spacing: -0.01em;
    color: #142724;
    outline: none;
  }

  /* ---- 2. Main Body Row: Options (Left) + Bubble & Nurse (Right) ---- */
  .s17b-main-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: clamp(14px, 3vw, 10px);
    padding: 0 8px;
  }

  /* ---- Left Column: 5 Radio Options ---- */
  .s17b-options-col {
    flex: 1 1 auto;
    max-width: 280px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .s17b-option-row {
    display: flex;
    align-items: center;
    gap: 14px;
    background: transparent;
    border: none;
    padding: 5px 8px;
    border-radius: 8px;
    cursor: pointer;
    text-align: left;
    transition: background-color 0.15s ease, transform 0.1s ease;
    user-select: none;
    font-family: inherit;
  }

  .s17b-option-row:hover {
    background-color: rgba(43, 122, 133, 0.08);
  }

  .s17b-option-row:active {
    transform: scale(0.98);
  }

  .s17b-checkbox {
    width: 25px;
    height: 25px;
    border-radius: 9999px;
    border: 2px solid #7c9da3;
    background-color: #d1e2e4;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  }

  .s17b-option-row:hover .s17b-checkbox {
    border-color: #2b7a85;
  }

  .s17b-checkbox--selected {
    background-color: #2b7a85;
    border-color: #1d575f;
    box-shadow: 0 2px 4px rgba(43, 122, 133, 0.35);
  }

  .s17b-radio-dot {
    width: 11px;
    height: 11px;
    border-radius: 9999px;
    background-color: #ffffff;
    display: block;
  }

  .s17b-option-label {
    font-size: clamp(16px, 2vw, 19px);
    font-weight: 500;
    color: #142724;
    line-height: 1.25;
    letter-spacing: -0.01em;
    transition: color 0.15s ease;
  }

  .s17b-option-label--selected {
    font-weight: 700;
  }

  /* ---- Right Column: Speech Bubble + Nurse Anna ---- */
  .s17b-right-col {
    flex: 0 0 auto;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 4px;
    pointer-events: none;
  }

  .s17b-bubble-container {
    position: relative;
    width: clamp(168px, 24vw, 208px);
    height: clamp(112px, 16vw, 138px);
    align-self: flex-start;
    margin-top: 4px;
    flex-shrink: 0;
  }

  .s17b-bubble-svg {
    width: 100%;
    height: 100%;
    overflow: visible;
    filter: drop-shadow(0 3px 5px rgba(35, 111, 122, 0.15));
  }

  .s17b-bubble-text {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 8px 20px 20px 14px;
    text-align: center;
    font-size: clamp(13.5px, 1.9vw, 16.5px);
    font-weight: 700;
    line-height: 1.28;
    color: #142724;
    letter-spacing: -0.01em;
  }

  .s17b-nurse-wrap {
    width: clamp(92px, 16vw, 136px);
    display: flex;
    align-items: flex-end;
    justify-content: center;
    flex-shrink: 0;
  }

  .s17b-nurse-img {
    width: 100%;
    height: auto;
    max-height: 250px;
    object-fit: contain;
    object-position: bottom center;
    user-select: none;
    pointer-events: none;
    display: block;
  }

  /* ---- Mobile Layout ---- */
  @media (max-width: 767px) {
    .s17b-root.is-auto {
      background-color: #fcfdf3;
    }

    .s17b-root.is-auto .s17b-content {
      padding: 14px 16px 20px;
      gap: 14px;
    }

    .s17b-root.is-auto .s17b-banner {
      max-width: 360px;
      padding: 10px 16px;
    }

    .s17b-root.is-auto .s17b-main-content {
      flex-direction: column;
      max-width: 360px;
      padding: 0;
      gap: 14px;
    }

    .s17b-root.is-auto .s17b-options-col {
      width: 100%;
      max-width: 100%;
      gap: 6px;
    }

    .s17b-root.is-auto .s17b-option-row {
      padding: 8px 12px;
      background-color: rgba(255, 255, 255, 0.72);
      border-radius: 10px;
    }

    .s17b-root.is-auto .s17b-option-label {
      font-size: 16px;
    }

    .s17b-root.is-auto .s17b-right-col {
      width: 100%;
      align-items: center;
      gap: 6px;
    }

    .s17b-root.is-auto .s17b-bubble-container {
      width: 184px;
      height: 120px;
      margin-top: 0;
      align-self: center;
    }

    .s17b-root.is-auto .s17b-bubble-text {
      font-size: 15px;
      font-weight: 600;
    }

    .s17b-root.is-auto .s17b-nurse-wrap {
      width: 92px;
    }
  }

  .s17b-root.is-mobile {
    background-color: #fcfdf3;
  }

  .s17b-root.is-mobile .s17b-content {
    padding: 14px 16px 20px;
    gap: 14px;
  }

  .s17b-root.is-mobile .s17b-banner {
    max-width: 360px;
    padding: 10px 16px;
  }

  .s17b-root.is-mobile .s17b-main-content {
    flex-direction: column;
    max-width: 360px;
    padding: 0;
    gap: 14px;
  }

  .s17b-root.is-mobile .s17b-options-col {
    width: 100%;
    max-width: 100%;
    gap: 6px;
  }

  .s17b-root.is-mobile .s17b-option-row {
    padding: 8px 12px;
    background-color: rgba(255, 255, 255, 0.72);
    border-radius: 10px;
  }

  .s17b-root.is-mobile .s17b-option-label {
    font-size: 16px;
  }

  .s17b-root.is-mobile .s17b-right-col {
    width: 100%;
    align-items: center;
    gap: 6px;
  }

  .s17b-root.is-mobile .s17b-bubble-container {
    width: 184px;
    height: 120px;
    margin-top: 0;
    align-self: center;
  }

  .s17b-root.is-mobile .s17b-bubble-text {
    font-size: 15px;
    font-weight: 600;
  }

  .s17b-root.is-mobile .s17b-nurse-wrap {
    width: 92px;
  }
`;

export function Slide17bLikelihoodScreen({
  variant = "auto",
  isSpanish = false,
  medicationName = "penicillin",
  selected,
  onSelect,
  onNext,
  onBack,
  loading = false,
  navProps,
  audioSrc,
  stepId = "slide17b_likelihood",
  transcriptText,
}: Slide17bLikelihoodScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [captionsOpen, setCaptionsOpen] = useState(false);
  const [localSelected, setLocalSelected] = useState<string | undefined>(selected);

  useEffect(() => {
    if (selected !== undefined) {
      setLocalSelected(selected);
    }
  }, [selected]);

  useEffect(() => {
    const timer = setTimeout(() => headingRef.current?.focus({ preventScroll: true }), 50);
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

  const rawQuestion = isSpanish
    ? "¿Qué tan probable es que hable con el médico de su hijo sobre las pruebas de alergia a [name]?"
    : "How likely are you to speak to your child's doctor about [name] allergy testing?";

  const questionTitle = resolveMedicineToken(rawQuestion, medicationName, isSpanish);

  const effectiveAudioSrc =
    audioSrc ||
    (isSpanish
      ? "/audio/exported/slide17b_likelihood_es.mp3"
      : "/audio/exported/slide17b_likelihood_en.mp3");

  const effectiveTranscript =
    transcriptText ||
    (isSpanish
      ? `${questionTitle}. Muy probable, Probable, No estoy seguro/a, Improbable, Muy improbable. Gracias por completar PEN-PAL.`
      : `${questionTitle}. Extremely likely, Likely, Unsure, Unlikely, Extremely unlikely. Thank you for completing PEN-PAL.`);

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
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
        const clips = getSlide19Clips(resolvedMed, isSpanish);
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

  const handleSelectOption = (value: string) => {
    setLocalSelected(value);
    if (onSelect) {
      onSelect(value);
    }
  };

  const handleNext = () => {
    stopAudio();
    if (onNext) onNext(localSelected);
    else navProps?.onNext(localSelected);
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
        : " is-auto";

  return (
    <div
      className={`s17b-root${variantClass}`}
      data-step-id={stepId || "slide17b_likelihood"}
    >
      <style>{SLIDE17B_CSS}</style>

      <audio
        ref={audioRef}
        src={effectiveAudioSrc}
        preload="none"
        onEnded={() => setIsPlaying(false)}
      />

      <main className="s17b-content">
        {/* 1. Top Yellow Banner */}
        <header className="s17b-banner" aria-label={questionTitle}>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="s17b-banner-title"
            id="slide17b-title"
          >
            {questionTitle}
          </h1>
        </header>

        {/* 2. Options (Left) + Speech Bubble & Nurse (Right) */}
        <div className="s17b-main-content">
          <div
            className="s17b-options-col"
            role="radiogroup"
            aria-labelledby="slide17b-title"
          >
            {LIKELIHOOD_OPTIONS.map((opt) => {
              const isSelected = isLikelihoodSelected(opt.value, localSelected);
              const label = isSpanish ? opt.labelEs : opt.labelEn;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectOption(opt.value)}
                  className="s17b-option-row"
                >
                  <div
                    className={`s17b-checkbox${isSelected ? " s17b-checkbox--selected" : ""}`}
                    aria-hidden="true"
                  >
                    {isSelected && <span className="s17b-radio-dot" />}
                  </div>
                  <span
                    className={`s17b-option-label${isSelected ? " s17b-option-label--selected" : ""}`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="s17b-right-col" aria-hidden="true">
            <div className="s17b-bubble-container">
              <svg
                viewBox="0 0 240 150"
                className="s17b-bubble-svg"
                aria-hidden="true"
              >
                <path
                  d="M 110 12
                     C 45 12, 10 36, 10 70
                     C 10 104, 52 126, 110 126
                     C 138 126, 164 121, 182 112
                     Q 214 136, 232 130
                     Q 216 112, 206 94
                     C 218 87, 224 78, 224 70
                     C 224 36, 175 12, 110 12 Z"
                  fill="#d8ede8"
                  stroke="#2b7a85"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
              <div className="s17b-bubble-text">
                {isSpanish ? (
                  <>
                    <span>Gracias</span>
                    <span>por completar</span>
                    <span>PEN-PAL.</span>
                  </>
                ) : (
                  <>
                    <span>Thank you</span>
                    <span>for completing</span>
                    <span>PEN-PAL.</span>
                  </>
                )}
              </div>
            </div>

            <div className="s17b-nurse-wrap">
              <img
                src="/images/Slide18.png"
                alt=""
                className="s17b-nurse-img"
                draggable={false}
              />
            </div>
          </div>
        </div>
      </main>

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
        backLabel={isSpanish ? "Revisar respuestas" : "Review Responses"}
        nextLabel={isSpanish ? "Finalizar encuesta" : "Finish Survey"}
        nextDisabled={!localSelected}
        loading={isLoading}
      />
    </div>
  );
}

export default Slide17bLikelihoodScreen;