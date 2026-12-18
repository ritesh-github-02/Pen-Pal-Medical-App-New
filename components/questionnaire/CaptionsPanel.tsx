"use client";

import React from "react";

export interface CaptionsPanelProps {
  text: string;
  onClose: () => void;
  isSpanish?: boolean;
  className?: string;
}

export function CaptionsPanel({
  text,
  onClose,
  isSpanish = false,
  className = "",
}: CaptionsPanelProps) {
  return (
    <div
      role="region"
      aria-label={isSpanish ? "Subtítulos de narración" : "Closed captions"}
      className={`relative z-30 shrink-0 w-[calc(100%-32px)] max-w-[680px] mx-auto mt-5 mb-2 bg-[#143833] text-white border-[1.5px] border-[#bddfd8] rounded-xl px-3.5 py-2 shadow-[0_4px_12px_rgba(0,0,0,0.18)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 transition-all duration-300 ease-in-out ${className}`}
    >
      <div className="flex items-center justify-between w-full sm:w-auto sm:contents">
        <span
          aria-hidden="true"
          className="bg-[#fdee8e] text-[#1a2624] text-[11px] font-extrabold uppercase px-1.5 py-0.5 rounded shrink-0 tracking-wider sm:order-1"
        >
          CC
        </span>

        <button
          type="button"
          onClick={onClose}
          aria-label={isSpanish ? "Cerrar subtítulos" : "Close captions"}
          title={isSpanish ? "Cerrar" : "Close"}
          className="w-7 h-7 rounded-full bg-[#fdee8e] text-[#143833] inline-flex items-center justify-center shrink-0 hover:brightness-95 cursor-pointer border-0 sm:order-3"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path
              d="M3 3L11 11M11 3L3 11"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      <p className="text-[13.5px] leading-[1.4] m-0 font-medium text-white flex-1 sm:order-2">
        {text}
      </p>
    </div>
  );
}
