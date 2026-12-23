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
      className='min-h-[100dvh] flex flex-col items-center justify-center p-5 sm:p-6 bg-[#6dc1c1] relative font-["Plus_Jakarta_Sans",sans-serif]'
    >
      {/* Language Switcher in Top-Right Corner */}
      {onSwitchLanguage && (
        <aside
          aria-label={isSpanish ? "Seleccionar idioma" : "Language selection"}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20"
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
        aria-labelledby="success-title"
        className="max-w-md sm:max-w-2xl w-full bg-[#fafdf3] border-[1.5px] border-[#236f7a] px-6 py-8 sm:px-14 sm:py-16 rounded-3xl shadow-[0_12px_32px_rgba(20,39,36,0.12)] flex flex-col items-start text-left sm:items-center sm:text-center justify-center gap-5 sm:gap-7 animate-in fade-in duration-150"
      >
        {/* App-matched Checkmark Icon */}
        <div
          className="w-20 h-20 sm:w-24 sm:h-24 bg-[#e6f3f2] border-[1.5px] border-[#236f7a] text-[#236f7a] flex items-center justify-center rounded-full shadow-2xs select-none"
          aria-hidden="true"
        >
          <svg
            width="36"
            height="36"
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
        <div className="flex flex-col items-start sm:items-center gap-3">
          <h1
            ref={headingRef}
            tabIndex={-1}
            id="success-title"
            className="text-3xl sm:text-4xl font-bold text-[#142724] tracking-tight outline-none"
          >
            {isSpanish ? "¡Gracias!" : "Thank You!"}
          </h1>
          <p className="text-lg sm:text-xl text-[#142724] leading-relaxed font-medium max-w-lg">
            {isSpanish
              ? "Sus respuestas han sido registradas. Gracias por participar en el estudio PEN-PAL."
              : "Your responses have been recorded. Thank you for participating in the PEN-PAL study."}
          </p>
        </div>

        {/* Safe-to-close footnote */}
        <div className="w-full pt-5 border-t border-[#236f7a]/20">
          <p className="text-base sm:text-lg text-[#142724]/80 font-semibold leading-snug">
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
