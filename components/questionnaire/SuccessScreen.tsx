"use client";

import React, { useRef, useEffect } from "react";

export interface SuccessScreenProps {
  locale: string;
  onSwitchLanguage?: (newLocale: string) => void;
  onClose?: () => void;
}

export function SuccessScreen({ locale, onSwitchLanguage }: SuccessScreenProps) {
  const isSpanish = locale === "es";
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.title = isSpanish
      ? "¡Gracias! | PEN-PAL"
      : "Thank You! | PEN-PAL";

    const timer = setTimeout(() => {
      headingRef.current?.focus();
    }, 150);

    return () => clearTimeout(timer);
  }, [isSpanish]);

  return (
    <div
      className='min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 bg-[#6dc1c1] relative font-["Plus_Jakarta_Sans",sans-serif]'
    >
      {/* Language Switcher in Top-Right Corner */}
      {onSwitchLanguage && (
        <aside
          aria-label={isSpanish ? "Seleccionar idioma" : "Language selection"}
          className="absolute top-6 right-6 z-20"
        >
          <div
            className="flex items-center gap-1 bg-white/90 border border-slate-200/90 shadow-2xs rounded-full p-1"
            role="group"
          >
            <button
              type="button"
              onClick={() => onSwitchLanguage("en")}
              aria-pressed={locale === "en"}
              className={`px-3 py-1.5 min-h-[36px] text-xs font-extrabold rounded-full transition-all cursor-pointer flex items-center gap-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#236f7a] ${
                locale === "en"
                  ? "bg-[#236f7a] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <span aria-hidden="true">🇺🇸</span>
              <span>English</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchLanguage("es")}
              aria-pressed={locale === "es"}
              className={`px-3 py-1.5 min-h-[36px] text-xs font-extrabold rounded-full transition-all cursor-pointer flex items-center gap-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#236f7a] ${
                locale === "es"
                  ? "bg-[#236f7a] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <span aria-hidden="true">🇲🇽</span>
              <span>Español</span>
            </button>
          </div>
        </aside>
      )}

      {/* Main Thank You Card */}
      <main
        id="main-content"
        className="max-w-md w-full bg-[#fafdf3] border-[1.5px] border-[#236f7a] px-7 py-10 sm:px-10 sm:py-12 rounded-3xl shadow-[0_12px_32px_rgba(20,39,36,0.12)] flex flex-col items-center justify-center text-center gap-5 animate-in fade-in duration-150"
      >
        {/* App-matched Checkmark Icon */}
        <div
          className="w-16 h-16 bg-[#e6f3f2] border-[1.5px] border-[#236f7a] text-[#236f7a] flex items-center justify-center rounded-full shadow-2xs select-none"
          aria-hidden="true"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        {/* Title & Body Copy */}
        <div className="flex flex-col items-center gap-2.5">
          <h1
            ref={headingRef}
            tabIndex={-1}
            id="success-title"
            className="text-2xl sm:text-[28px] font-bold text-[#142724] tracking-tight outline-none"
          >
            {isSpanish ? "¡Gracias!" : "Thank You!"}
          </h1>
          <p className="text-base text-[#142724] leading-relaxed font-medium">
            {isSpanish
              ? "Sus respuestas han sido registradas. Gracias por participar en el estudio PEN-PAL."
              : "Your responses have been recorded. Thank you for participating in the PEN-PAL study."}
          </p>
        </div>

        {/* Safe-to-close footnote */}
        <div className="w-full pt-4 border-t border-[#236f7a]/20">
          <p className="text-sm text-[#142724]/80 font-semibold leading-snug">
            {isSpanish
              ? "Ahora puede cerrar esta ventana de forma segura."
              : "You may now safely close this window."}
          </p>
        </div>
      </main>
    </div>
  );
}

export default SuccessScreen;
