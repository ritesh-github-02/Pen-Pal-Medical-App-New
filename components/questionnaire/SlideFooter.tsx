"use client";

import React from "react";

export interface SlideFooterProps {
  isSpanish?: boolean;
  showCaptions: boolean;
  audioPlaying: boolean;
  onToggleCaptions: () => void;
  onToggleAudio: () => void;
  onBack?: () => void;
  onNext?: () => void;
  backLabel?: string;
  nextLabel?: string;
  nextDisabled?: boolean;
  loading?: boolean;
  hideBack?: boolean;
}

/**
- Shared footer for questionnaire slides, rendered outside scaled `.s*-stage`
- containers so Back/Next and CC/Play buttons have identical sizing on every slide.
 */
export function SlideFooter({
  isSpanish = false,
  showCaptions,
  audioPlaying,
  onToggleCaptions,
  onToggleAudio,
  onBack,
  onNext,
  backLabel,
  nextLabel,
  nextDisabled = false,
  loading = false,
  hideBack = false,
}: SlideFooterProps) {
  const resolvedBack = backLabel ?? (isSpanish ? "Atrás" : "Back");
  const resolvedNext = nextLabel ?? (isSpanish ? "Siguiente" : "Next");

  return (
    <div className="relative w-full max-w-[760px] mx-auto px-4 sm:px-6 pt-1 pb-4 md:pb-6 xl:pb-9 flex flex-col sm:flex-row items-center justify-center gap-3 shrink-0">
      <div className="flex items-center justify-center gap-3 sm:order-2 sm:absolute sm:right-6 shrink-0">
        <button
          type="button"
          onClick={onToggleCaptions}
          aria-pressed={showCaptions}
          aria-label={
            showCaptions
              ? isSpanish ? "Ocultar subtítulos" : "Hide closed captions"
              : isSpanish ? "Mostrar subtítulos" : "Show closed captions"
          }
          className="inline-flex items-center justify-center min-w-[46px] min-h-[46px] p-1 text-[#2b7a85] hover:opacity-80 cursor-pointer bg-transparent border-0"
        >
          <svg width="48" height="41" viewBox="0 0 42 36" fill="none" aria-hidden="true">
            <path
              d="M 10 5 H 32 C 35.866 5 38 7.134 38 11 V 19.5 C 38 23.366 35.866 25.5 32 25.5 H 25.2 C 24.4 25.5 23.6 26 23.2 26.8 L 21.8 29.5 C 21.4 30.3 20.6 30.3 20.2 29.5 L 18.8 26.8 C 18.4 26 17.6 25.5 16.8 25.5 H 10 C 6.134 25.5 4 23.366 4 19.5 V 11 C 4 7.134 6.134 5 10 5 Z"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill={showCaptions ? "currentColor" : "none"}
            />
            <text
              x="21"
              y="15.5"
              textAnchor="middle"
              dominantBaseline="central"
              fill={showCaptions ? "#ffffff" : "currentColor"}
              fontSize="13.5"
              fontWeight="500"
              fontFamily="ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
              letterSpacing="0.5px"
            >
              CC
            </text>
          </svg>
        </button>

        <button
          type="button"
          onClick={onToggleAudio}
          aria-pressed={audioPlaying}
          aria-label={
            audioPlaying
              ? isSpanish ? "Pausar narración de audio" : "Pause audio narration"
              : isSpanish ? "Reproducir narración de audio" : "Play audio narration"
          }
          className="inline-flex items-center justify-center min-w-[46px] min-h-[46px] p-1 text-[#2b7a85] hover:opacity-80 cursor-pointer bg-transparent border-0"
        >
          {audioPlaying ? (
            <svg width="52" height="41" viewBox="0 0 46 36" fill="none" aria-hidden="true">
              <path
                d="M 5 8.5 C 5 6 7.5 4.8 9.8 6 L 26.5 15.2 C 28.8 16.5 28.8 19.5 26.5 20.8 L 9.8 30 C 7.5 31.2 5 30 5 27.5 Z"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
                fill="currentColor"
              />
              <rect x="10.2" y="13.5" width="2.5" height="9" rx="1" fill="#ffffff" />
              <rect x="14.6" y="13.5" width="2.5" height="9" rx="1" fill="#ffffff" />
              <path d="M 32.5 11.5 C 36 15 36 21 32.5 24.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M 37.5 7.5 C 43 13 43 23 37.5 28.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="52" height="41" viewBox="0 0 46 36" fill="none" aria-hidden="true">
              <path
                d="M 5 8.5 C 5 6 7.5 4.8 9.8 6 L 26.5 15.2 C 28.8 16.5 28.8 19.5 26.5 20.8 L 9.8 30 C 7.5 31.2 5 30 5 27.5 Z"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
                fill="none"
              />
              <text
                x="14.5"
                y="18"
                textAnchor="middle"
                dominantBaseline="central"
                fill="currentColor"
                fontSize="7.2"
                fontWeight="500"
                fontFamily="ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
              >
                play
              </text>
              <path d="M 32.5 11.5 C 36 15 36 21 32.5 24.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M 37.5 7.5 C 43 13 43 23 37.5 28.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      <div className="flex items-center justify-center gap-3.5 w-full sm:w-auto sm:order-1">
        {!hideBack && onBack && (
          <button
            type="button"
            onClick={onBack}
            disabled={loading}
            className="flex-1 sm:flex-none sm:min-w-[120px] min-h-[44px] py-1.5 px-3 sm:px-6 inline-flex items-center justify-center text-center leading-tight rounded-full bg-[#c9dde0] text-[#143833] font-bold text-[14px] sm:text-[16px] border-[1.5px] border-[#2b7a85] hover:brightness-95 cursor-pointer disabled:opacity-50"
          >
            {resolvedBack}
          </button>
        )}
        {onNext && (
          <button
            type="button"
            onClick={onNext}
            disabled={nextDisabled || loading}
            className="flex-1 sm:flex-none sm:min-w-[120px] min-h-[44px] py-1.5 px-3 sm:px-6 inline-flex items-center justify-center text-center leading-tight rounded-full bg-[#feff9f] text-[#143833] font-bold text-[14px] sm:text-[16px] border-[1.5px] border-[#2b7a85] hover:brightness-95 cursor-pointer disabled:opacity-50"
          >
            {resolvedNext}
          </button>
        )}
      </div>
    </div>
  );
}