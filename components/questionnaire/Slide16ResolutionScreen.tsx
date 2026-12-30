"use client";

import React, { useState, useRef, useEffect } from "react";
import { SlideFooter } from "./SlideFooter";
import { CaptionsPanel } from "./CaptionsPanel";

// ============================================================================
// Constants (matches reference tablet aspect 827x577 = 1.433)
// ============================================================================
const STAGE_W = 760;
const STAGE_H = 530;

export interface Slide16ResolutionScreenProps {
  variant?: "auto" | "desktop" | "mobile";
  isSpanish?: boolean;
  selected?: string;
  medicines?: string[];
  resolutionMedicines?: string[];
  route?: string;
  resolutionRoute?: string;
  onSelectResolution?: (val: string) => void;
  onSelect?: (val: string) => void;
  onSelectMedicines?: (meds: string[]) => void;
  onMedicinesSelect?: (meds: string[]) => void;
  onSelectRoute?: (route: string) => void;
  onRouteChange?: (route: string) => void;
  onNext?: () => void;
  onBack?: () => void;
  backLabel?: string;
  nextLabel?: string;
  loading?: boolean;
  audioSrc?: string;
  transcriptText?: string;
  stepId?: string;
  locale?: string;
  navProps?: {
    onNext: (explicitAnswer?: any) => void;
    onBack: () => void;
    loading?: boolean;
    headingRef?: React.RefObject<HTMLHeadingElement | null>;
  };
}

interface ResolutionOption {
  value: string;
  labelEn: string;
  labelEs: string;
}

export const RESOLUTION_OPTIONS: ResolutionOption[] = [
  { value: "with_medication", labelEn: "With medication", labelEs: "Con medicación" },
  { value: "on_its_own", labelEn: "On its own", labelEs: "Por sí sola" },
  { value: "unsure", labelEn: "I don't know", labelEs: "No estoy seguro/ No lo sé" },
];

export const MEDICATION_OPTIONS = [
  { value: "allergy_medicine", labelEn: "Allergy medicine\n(Benadryl, Zyrtec)", labelEs: "Medicina para la alergia\n(Benadryl, Zyrtec)" },
  { value: "steroid_medicine", labelEn: "Steroid medicine\n(Prednisone)", labelEs: "Medicamento esteroide\n(Prednisona)" },
  { value: "epinephrine", labelEn: "Epinephrine\n(EpiPen)", labelEs: "Epinefrina\n(EpiPen)" },
  { value: "unsure", labelEn: "I don't know", labelEs: "No estoy seguro/ No lo sé" },
];

export const ROUTE_OPTIONS = [
  { value: "mouth", labelEn: "Oral/mouth", labelEs: "Vía oral" },
  { value: "iv", labelEn: "IV", labelEs: "Intravenosa" },
  { value: "shot", labelEn: "Shot", labelEs: "Inyección" },
  { value: "unsure", labelEn: "I don't know", labelEs: "No estoy seguro/ No lo sé" },
];

function isResolutionSelected(optValue: string, currentSelected?: string): boolean {
  if (!currentSelected) return false;
  const s = currentSelected.trim().toLowerCase();
  if (s === optValue) return true;
  if (optValue === "with_medication" && (s === "with medication" || s.includes("medicación") || s.includes("medicamentos"))) return true;
  if (optValue === "on_its_own" && (s === "on its own" || s.includes("por sí sola"))) return true;
  if (optValue === "unsure" && (s.includes("unsure") || s.includes("know") || s.includes("no estoy seguro"))) return true;
  return false;
}

function isMedSelected(optValue: string, meds: string[]): boolean {
  return meds.some((m) => {
    const s = m.trim().toLowerCase();
    if (s === optValue) return true;
    if (optValue === "allergy_medicine" && (s.includes("allergy") || s.includes("benadryl") || s.includes("alergia"))) return true;
    if (optValue === "steroid_medicine" && (s.includes("steroid") || s.includes("prednis") || s.includes("esteroidea"))) return true;
    if (optValue === "epinephrine" && (s.includes("epi") || s.includes("epinefrina"))) return true;
    if (optValue === "unsure" && (s.includes("unsure") || s.includes("know") || s.includes("no estoy seguro"))) return true;
    return false;
  });
}

function isRouteSelected(optValue: string, currentRoute?: string): boolean {
  if (!currentRoute) return false;
  const s = currentRoute.trim().toLowerCase();
  if (s === optValue) return true;
  if (optValue === "mouth" && (s === "mouth" || s.includes("boca"))) return true;
  if (optValue === "iv" && (s === "iv" || s.includes("intravenosa"))) return true;
  if (optValue === "shot" && (s === "shot" || s.includes("inyección"))) return true;
  if (optValue === "unsure" && (s.includes("unsure") || s.includes("know") || s.includes("no estoy seguro"))) return true;
  return false;
}

const mobileLayoutCSS = (scope: string) => `
  ${scope} {
    align-items: flex-start;
    overflow-y: auto;
    background-color: #fcfdf3;
  }
  ${scope} .s16-stage {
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
    padding: 14px 12px calc(10px + env(safe-area-inset-bottom, 0px)) 12px !important;
    gap: 14px !important;
    box-sizing: border-box !important;
    overflow: visible !important;
    background-color: transparent !important;
  }
  ${scope} .s16-stage-body { display: contents !important; min-height: 0 !important; }
  ${scope} .s16-heading {
    position: static !important;
    width: 100% !important;
    max-width: 380px !important;
    font-size: 18px !important;
    line-height: 1.35 !important;
    text-align: left !important;
    margin: 0 auto 14px auto !important;
  }
  ${scope} .s16-card {
    position: static !important;
    width: 100% !important;
    max-width: 380px !important;
    min-height: auto !important;
    padding: 14px 10px !important;
    margin: 0 auto !important;
  }
  ${scope} .s16-options-row {
    display: flex !important;
    flex-direction: row !important;
    flex-wrap: wrap !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 8px 6px !important;
    width: 100% !important;
  }
  ${scope} .s16-option-btn {
    width: auto !important;
    flex: 0 1 auto !important;
    min-height: 36px !important;
    padding: 6px 8px !important;
    font-size: clamp(14.5px, 3vw, 13.5px) !important;
    line-height: 1.2 !important;
    white-space: nowrap !important;
  }
  ${scope} .s16-nurse {
    position: static !important;
    width: 90px !important;
    height: 210px !important;
    margin: 0 auto !important;
  }
  ${scope} .s16-bottom-bar {
    position: static !important;
    height: auto !important;
    flex-direction: column !important;
    align-items: center !important;
    gap: 8px !important;
    padding: 4px 0 0 0 !important;
    width: 100% !important;
    max-width: 360px !important;
  }
  ${scope} .s16-audio-controls { position: static !important; order: 1 !important; margin: 0 auto !important; }
  ${scope} .s16-nav-center { position: static !important; order: 2 !important; transform: none !important;
    zoom: 1 !important; width: 100% !important; gap: 14px !important; justify-content: space-between !important; }
  ${scope} .s16-btn-nav { flex: 1 1 0% !important; height: 44px !important; min-height: 44px !important; font-size: 16px !important; }
  ${scope} .s16-captions-panel { position: static !important; width: 100% !important; max-width: 360px !important; margin: 0 auto !important; bottom: auto !important; }
`;

const SLIDE16_CSS = `
  .s16-sr-only {
    position: absolute !important;
    width: 1px !important; height: 1px !important;
    padding: 0 !important; margin: -1px !important;
    overflow: hidden !important; clip: rect(0, 0, 0, 0) !important;
    white-space: nowrap !important; border: 0 !important;
  }
  .s16-root button:focus-visible,
  .s16-root [tabindex="0"]:focus-visible {
    outline: 3px solid #143833 !important;
    outline-offset: 2px !important;
  }
  .s16-heading:focus, .s16-heading:focus-visible { outline: none !important; }

  .s16-root, .s16-root *, .s16-root *::before, .s16-root *::after { box-sizing: border-box; }

  .s16-root {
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

  .s16-stage {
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
  .s16-stage-body {
    position: relative;
    min-height: 446px;
    flex: 1 0 auto;
  }

  /* ---- 1. Left-aligned Bold Heading ---- */
  .s16-heading {
    position: absolute;
    left: 62px;
    top: 72px;
    width: 640px;
    margin: 0;
    padding: 0;
    font-size: 21.5px;
    line-height: 1.35;
    font-weight: 700;
    color: #1d2423;
    letter-spacing: -0.015em;
    text-align: left;
    outline: none;
    z-index: 5;
  }

  /* ---- 2. Sage-Teal Card ---- */
  .s16-card {
    position: absolute;
    left: 62px;
    top: 152px;
    width: 476px;
    min-height: 124px;
    background-color: #8bb6b0;
    border-radius: 14px;
    padding: 20px 22px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 5;
  }

  .s16-options-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 10px 12px;
    width: 100%;
  }

  .s16-option-btn {
    min-height: 36px;
    padding: 7px 12px;
    border-radius: 6px;
    background-color: #ffffff;
    border: 1.3px solid #2b7a85;
    color: #1d2423;
    font-size: 14.5px;
    font-weight: 500;
    line-height: 1.2;
    text-align: center;
    white-space: nowrap;
    box-shadow: 0 2px 3px rgba(0, 0, 0, 0.14);
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: inherit;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .s16-option-btn:hover {
    background-color: #f3f9f8;
    border-color: #1c5249;
    transform: translateY(-1px);
  }
  .s16-option-btn:active { transform: scale(0.98); }

  .s16-option-btn--selected {
    background-color: #ffd41d !important;
    border-color: #1c5249 !important;
    color: #142724 !important;
    font-weight: 600;
  }

  .s16-meds-badge {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    background-color: rgba(255, 255, 255, 0.92);
    border: 1px solid rgba(20, 58, 52, 0.25);
    border-radius: 8px;
    padding: 5px 10px;
    margin-top: 10px;
    font-size: 12.5px;
    color: #143833;
  }
  .s16-meds-badge-text {
    display: flex;
    align-items: flex-start;
    gap: 4px;
    white-space: normal;
    word-break: break-word;
    line-height: 1.3;
    min-width: 0;
  }
  .s16-change-btn {
    background: none;
    border: none;
    color: #1f4d45;
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
    padding: 0;
    margin-left: 8px;
    font-size: 12.5px;
    flex-shrink: 0;
  }

  /* ---- 3. Nurse Anna (Right, Hands Clasped) ---- */
  .s16-nurse {
    position: absolute;
    left: 551px;
    top: 120px;
    width: 176px;
    height: 285px;
    z-index: 6;
    user-select: none;
    pointer-events: none;
  }
  .s16-nurse img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }

  /* ---- Captions Drawer ---- */
  .s16-captions-panel {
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
  .s16-captions-tag {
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
  .s16-captions-text { font-size: 13.5px; line-height: 1.4; margin: 0; font-weight: 500; color: #fff; }

  /* ---- 4. Unified Bottom Bar ---- */
  .s16-bottom-bar {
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
  .s16-nav-center {
    position: absolute;
    left: 50%;
    bottom: 20px;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 54px;
  }
  .s16-btn-nav {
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
  .s16-btn-nav:active:not(:disabled) { transform: scale(0.97); }
  .s16-btn-back { background-color: #c6dce0; }
  .s16-btn-back:hover:not(:disabled) { background-color: #b4d1d6; }
  .s16-btn-next { background-color: #f9fa9a; }
  .s16-btn-next:hover:not(:disabled) { background-color: #f5f77a; }
  .s16-btn-nav:disabled { opacity: 0.48; cursor: not-allowed; }

  .s16-audio-controls {
    position: absolute;
    right: 52px;
    bottom: 18px;
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .s16-icon-btn {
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
  .s16-icon-btn:hover { opacity: 0.82; transform: scale(1.04); }
  .s16-icon-btn:active { transform: scale(0.95); }
  .s16-icon-btn[aria-pressed="true"] { background-color: transparent; }

  /* ---- Modals 17 & 18 ---- */
  .s16-modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    background-color: rgba(0, 0, 0, 0.45);
    backdrop-filter: blur(2px);
  }
  .s16-modal17-card,
  .s16-modal18-card {
    position: relative;
    background-color: #fffef2;
    border: 2px solid #142724;
    border-radius: 24px;
    padding: 2.25rem 2.5rem 1.75rem 2.5rem;
    max-width: 760px;
    max-height: 90dvh;
    overflow-y: auto;
    width: 100%;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
    display: flex;
    flex-direction: column;
    gap: 1.35rem;
    animation: s16FadeIn 0.18s ease-out;
  }
  .s16-modal-close-x {
    position: absolute;
    top: 1rem;
    right: 1.25rem;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 9999px;
    border: none;
    background: transparent;
    color: rgba(20, 39, 36, 0.7);
    font-size: 1.25rem;
    font-weight: 700;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease;
  }
  .s16-modal-close-x:hover {
    background-color: rgba(0, 0, 0, 0.06);
    color: #142724;
  }
  @keyframes s16FadeIn {
    from { opacity: 0; transform: scale(0.96); }
    to { opacity: 1; transform: scale(1); }
  }
  .s16-modal-heading {
    font-size: 1.5rem;
    font-weight: 700;
    line-height: 1.3;
    color: #142724;
    margin: 0;
    padding: 0 2rem;
    text-align: center;
    outline: none;
  }
  .s16-modal17-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
    width: 100%;
  }
  .s16-med-btn,
  .s16-route-btn {
    min-height: 62px;
    padding: 0.9rem 1.25rem;
    border-radius: 10px;
    background-color: #ffffff;
    border: 2px solid #236f7a;
    color: #142724;
    font-size: 1.0625rem;
    font-weight: 700;
    line-height: 1.25;
    text-align: left;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
    cursor: pointer;
    transition: all 0.15s ease;
    outline: none;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 0.65rem;
    white-space: normal;
    font-family: inherit;
  }
  @media (max-width: 767px) {
    .s16-modal17-grid {
      gap: 0.5rem !important;
    }
    .s16-med-btn {
      padding: 0.55rem 0.4rem !important;
      gap: 0.35rem !important;
      font-size: 0.875rem !important;
      line-height: 1.4 !important;
    }
  }
  .s16-checkbox-square {
    width: 18px;
    height: 18px;
    border-radius: 3px;
    border: 1.8px solid #236f7a;
    background-color: #ffffff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }
  .s16-med-btn--selected .s16-checkbox-square {
    background-color: #1c5249;
    border-color: #142724;
    color: #ffffff;
  }
  .s16-med-btn:hover,
  .s16-route-btn:hover {
    background-color: #f2f8f6;
    border-color: #1c5249;
    transform: translateY(-1px);
  }
  .s16-med-btn--selected,
  .s16-route-btn--selected {
    background-color: #ffd41d !important;
    border-color: #1c5249 !important;
    color: #142724 !important;
  }
  .s16-modal17-footer {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 0.25rem;
  }
  .s16-more-questions-btn,
  .s16-done-btn {
    background-color: #f9fa9a;
    border: 1.6px solid #2b7a85;
    border-radius: 9999px;
    padding: 0.65rem 1.6rem;
    font-size: 1rem;
    font-weight: 700;
    color: #142724;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    cursor: pointer;
    transition: background-color 0.15s ease;
  }
  .s16-more-questions-btn {
    background-color: #c6dce0;
  }
  .s16-more-questions-btn:hover { background-color: #b4d1d6; }
  .s16-done-btn:hover { background-color: #f5f77a; }

  .s16-modal18-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 1rem;
    width: 100%;
  }
  .s16-route-btn {
    flex: 1 1 130px;
    justify-content: center;
    text-align: center;
  }

  ${mobileLayoutCSS(".s16-root.is-mobile")}
  @media (max-width: 767px) {
    .s16-modal17-card,
    .s16-modal18-card {
      padding: 1.5rem 1.25rem 1.25rem 1.25rem;
      border-radius: 20px;
      gap: 1rem;
    }
    .s16-modal-heading { font-size: 1.25rem; }
    .s16-modal17-grid,
    .s16-modal18-row { gap: 0.75rem; }
    .s16-med-btn,
    .s16-route-btn { min-height: 52px; padding: 0.7rem 0.75rem; font-size: 0.95rem; }
    ${mobileLayoutCSS(".s16-root:not(.is-desktop)")}
  }
`;

export function Slide16ResolutionScreen({
  variant = "auto",
  isSpanish = false,
  selected,
  medicines,
  resolutionMedicines,
  route,
  resolutionRoute,
  onSelectResolution,
  onSelect,
  onSelectMedicines,
  onMedicinesSelect,
  onSelectRoute,
  onRouteChange,
  onNext,
  onBack,
  backLabel,
  nextLabel,
  loading = false,
  audioSrc,
  transcriptText,
  stepId,
  locale,
  navProps,
}: Slide16ResolutionScreenProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const modal17HeadingRef = useRef<HTMLHeadingElement | null>(null);
  const modal18HeadingRef = useRef<HTMLHeadingElement | null>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [scale, setScale] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [captionsOpen, setCaptionsOpen] = useState(false);

  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const effectiveAudioSrc = isSpanish
    ? `${basePath}/audio/es/slides/slide15_es.mp3`
    : `${basePath}/audio/en/slides/slide15_en.mp3`;

  const effectiveTranscript =
    transcriptText ||
    (isSpanish
      ? "¿Cómo desapareció la reacción de su hijo? Con medicamentos, Por sí sola, No estoy seguro/No lo sé."
      : "How did your child's reaction go away? With medication, On its own, I don't know.");

  const initialMeds = medicines ?? resolutionMedicines ?? [];
  const initialRoute = route ?? resolutionRoute;
  const handleResolution = onSelectResolution ?? onSelect ?? (() => {});
  const handleMedicines = onSelectMedicines ?? onMedicinesSelect;
  const handleRoute = onSelectRoute ?? onRouteChange;

  const [modal17Open, setModal17Open] = useState(false);
  const [modal18Open, setModal18Open] = useState(false);

  const [activeMeds, setActiveMeds] = useState<string[]>(initialMeds);
  const [activeRoute, setActiveRoute] = useState<string | undefined>(initialRoute);

  useEffect(() => {
    if (medicines !== undefined || resolutionMedicines !== undefined) {
      setActiveMeds(medicines ?? resolutionMedicines ?? []);
    }
  }, [medicines, resolutionMedicines]);

  useEffect(() => {
    if (route !== undefined || resolutionRoute !== undefined) {
      setActiveRoute(route ?? resolutionRoute);
    }
  }, [route, resolutionRoute]);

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

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopAudio();
      return;
    }
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      const playPromise = audioRef.current.play();
      if (playPromise) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    }
  };

  // Trap focus & Escape for Modal 17 (Medicines)
  useEffect(() => {
    if (!modal17Open) return;
    const timer = setTimeout(() => modal17HeadingRef.current?.focus(), 50);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModal17Open(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modal17Open]);

  // Trap focus & Escape for Modal 18 (Route)
  useEffect(() => {
    if (!modal18Open) return;
    const timer = setTimeout(() => modal18HeadingRef.current?.focus(), 50);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModal18Open(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modal18Open]);

  const handleMainOption = (val: string) => {
    handleResolution(val);
    if (isResolutionSelected("with_medication", val)) {
      setTimeout(() => setModal17Open(true), 150);
    } else {
      setActiveMeds([]);
      setActiveRoute(undefined);
      if (handleMedicines) handleMedicines([]);
      if (handleRoute) handleRoute("");
    }
  };

  const toggleMed = (val: string) => {
    let updated: string[];
    const hasUnsure = isMedSelected("unsure", activeMeds);
    if (val === "unsure") {
      updated = hasUnsure ? [] : ["unsure"];
    } else {
      const withoutUnsure = activeMeds.filter((m) => !isMedSelected("unsure", [m]));
      if (isMedSelected(val, withoutUnsure)) {
        updated = withoutUnsure.filter((m) => !isMedSelected(val, [m]));
      } else {
        updated = [...withoutUnsure, val];
      }
    }
    setActiveMeds(updated);
    if (handleMedicines) handleMedicines(updated);
  };

  const handleRouteSelect = (val: string) => {
    setActiveRoute(val);
    if (handleRoute) handleRoute(val);
  };

  const handleNextClick = () => {
    stopAudio();
    if (onNext) onNext();
    else if (navProps?.onNext) navProps.onNext(selected);
  };

  const handleBackClick = () => {
    stopAudio();
    if (onBack) onBack();
    else if (navProps?.onBack) navProps.onBack();
  };

  const isLoading = loading || navProps?.loading || false;
  const isNextEnabled = !!selected && !isLoading;

  const handleArrowKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      nextIndex = (index + 1) % RESOLUTION_OPTIONS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      nextIndex = (index - 1 + RESOLUTION_OPTIONS.length) % RESOLUTION_OPTIONS.length;
    } else if (e.key === "Home") {
      e.preventDefault();
      nextIndex = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      nextIndex = RESOLUTION_OPTIONS.length - 1;
    }

    if (nextIndex !== -1) {
      const nextOpt = RESOLUTION_OPTIONS[nextIndex];
      handleMainOption(nextOpt.value);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  const medsSummary = activeMeds.length > 0
    ? activeMeds
        .map((m) => {
          const match = MEDICATION_OPTIONS.find((opt) => isMedSelected(opt.value, [m]));
          if (match) return (isSpanish ? match.labelEs : match.labelEn).split("\n")[0];
          return m.split(" (")[0];
        })
        .join(", ")
    : "";

  const activeRouteDisplay = activeRoute
    ? (() => {
        const match = ROUTE_OPTIONS.find((opt) => isRouteSelected(opt.value, activeRoute));
        return match ? (isSpanish ? match.labelEs : match.labelEn) : activeRoute;
      })()
    : "";

  const variantClass =
    variant === "mobile"
      ? " is-mobile"
      : variant === "desktop"
      ? " is-desktop"
      : "";

  return (
    <div id="slide-content" ref={rootRef} className={`s16-root${variantClass}`} data-step-id={stepId || "screen6_4b_resolution_type"}>
      <style>{SLIDE16_CSS}</style>

      <audio
        ref={audioRef}
        src={effectiveAudioSrc}
        preload="none"
        onEnded={() => setIsPlaying(false)}
      />

      <div
        className="s16-stage"
        style={variant === "mobile" ? undefined : { zoom: scale }}
      >
        <div className="s16-stage-body">
        {/* 1. Heading */}
        <h1
          ref={headingRef}
          tabIndex={-1}
          id="slide16-title"
          className="s16-heading"
        >
          {isSpanish
            ? "¿Cómo desapareció la reacción de su hijo?"
            : "How did your child's reaction go away?"}
        </h1>

        {/* 2. Sage-Teal Card */}
        <div className="s16-card">
          <div
            role="radiogroup"
            aria-labelledby="slide16-title"
            className="s16-options-row"
          >
            {RESOLUTION_OPTIONS.map((opt, index) => {
              const isChecked = isResolutionSelected(opt.value, selected);
              const label = isSpanish ? opt.labelEs : opt.labelEn;

              return (
                <button
                  key={opt.value}
                  ref={(el) => {
                    buttonRefs.current[index] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isChecked}
                  tabIndex={isChecked || (!selected && index === 0) ? 0 : -1}
                  onClick={() => handleMainOption(opt.value)}
                  onKeyDown={(e) => handleArrowKeyDown(e, index)}
                  className={`s16-option-btn${isChecked ? " s16-option-btn--selected" : ""}`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {isResolutionSelected("with_medication", selected) && (activeMeds.length > 0 || activeRoute) && (
            <div className="s16-meds-badge">
              <span className="s16-meds-badge-text">
                <strong style={{ flexShrink: 0 }}>{isSpanish ? "Medicamento:" : "Meds:"}</strong>
                <span>
                  {medsSummary || (isSpanish ? "Seleccionado" : "Selected")}
                  {activeRouteDisplay && <span> ({activeRouteDisplay})</span>}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setModal17Open(true)}
                className="s16-change-btn"
              >
                {isSpanish ? "Cambiar" : "Change"}
              </button>
            </div>
          )}
        </div>

        {/* 3. Nurse Anna (Right, Hands Clasped) */}
        <div className="s16-nurse" aria-hidden="true">
          <img
            src="/images/slide15annanew.png?v=6"
            alt=""
            draggable={false}
          />
        </div>

        {/* Captions Drawer */}
        </div>

        

        {/* 4. Unified Bottom Bar */}
        <div className="s16-bottom-bar" style={{ display: "none" }}>
          <div className="s16-nav-center">
            <button
              type="button"
              onClick={handleBackClick}
              disabled={isLoading}
              className="s16-btn-nav s16-btn-back"
              aria-label={isSpanish ? "Atrás" : "Back"}
            >
              {isSpanish ? "Atrás" : "Back"}
            </button>
            <button
              type="button"
              onClick={handleNextClick}
              disabled={!isNextEnabled}
              className="s16-btn-nav s16-btn-next"
              aria-label={isSpanish ? "Siguiente" : "Next"}
            >
              {isSpanish ? "Siguiente" : "Next"}
            </button>
          </div>

          <div className="s16-audio-controls">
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
              className="s16-icon-btn"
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
              className="s16-icon-btn"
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
        onBack={onBack}
        onNext={onNext}
        backLabel={backLabel}
        nextLabel={nextLabel}
        loading={loading}
      />

      {/* MODAL 17: Medication Selection */}
      {modal17Open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-17-heading"
          className="s16-modal-overlay"
        >
          <div className="s16-modal17-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => {
                if (handleMedicines) handleMedicines(activeMeds);
                setModal17Open(false);
              }}
              className="s16-modal-close-x"
              aria-label={isSpanish ? "Cerrar" : "Close"}
            >
              ✕
            </button>
            <h2
              id="modal-17-heading"
              ref={modal17HeadingRef}
              tabIndex={-1}
              className="s16-modal-heading"
            >
              {isSpanish
                ? "¿Qué medicamento se le administró a su hijo por la reacción?"
                : "What medicine was given to your child for the reaction?"}
              <span style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#4a6b65", marginTop: "4px" }}>
                {isSpanish ? "Seleccione todo lo que corresponda" : "Select all that apply"}
              </span>
            </h2>

            <div className="s16-modal17-grid">
              {MEDICATION_OPTIONS.map((opt) => {
                const isChecked = isMedSelected(opt.value, activeMeds);
                const label = isSpanish ? opt.labelEs : opt.labelEn;

                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="checkbox"
                    aria-checked={isChecked}
                    onClick={() => toggleMed(opt.value)}
                    className={`s16-med-btn${isChecked ? " s16-med-btn--selected" : ""}`}
                    style={opt.value === "unsure" ? { borderRadius: "9999px" } : undefined}
                  >
                    <span className="s16-checkbox-square" aria-hidden="true">
                      {isChecked && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="s16-modal17-footer">
              <button
                type="button"
                onClick={() => {
                  setModal17Open(false);
                  setTimeout(() => setModal18Open(true), 150);
                }}
                className="s16-more-questions-btn"
                style={{ background: "#2b7a85", color: "#ffffff", borderColor: "#1f5f68" }}
              >
                <span>{isSpanish ? "Más preguntas >>" : "More Questions >>"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (handleMedicines) handleMedicines(activeMeds);
                  setModal17Open(false);
                }}
                className="s16-done-btn"
              >
                {isSpanish ? "Listo" : "Done"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 18: Route Administered */}
      {modal18Open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-18-heading"
          className="s16-modal-overlay"
        >
          <div className="s16-modal18-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => {
                if (activeRoute && handleRoute) handleRoute(activeRoute);
                setModal18Open(false);
              }}
              className="s16-modal-close-x"
              aria-label={isSpanish ? "Cerrar" : "Close"}
            >
              ✕
            </button>
            <h2
              id="modal-18-heading"
              ref={modal18HeadingRef}
              tabIndex={-1}
              className="s16-modal-heading"
            >
              {isSpanish
                ? "¿Cómo recibió su hijo el medicamento?"
                : "How did your child receive the medication?"}
            </h2>

            <div className="s16-modal18-row">
              {ROUTE_OPTIONS.map((opt) => {
                const isChecked = isRouteSelected(opt.value, activeRoute);
                const label = isSpanish ? opt.labelEs : opt.labelEn;

                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={isChecked}
                    onClick={() => handleRouteSelect(opt.value)}
                    className={`s16-route-btn${isChecked ? " s16-route-btn--selected" : ""}`}
                    style={opt.value === "unsure" ? { borderRadius: "9999px" } : undefined}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="s16-modal17-footer">
              <button
                type="button"
                onClick={() => {
                  if (activeRoute && handleRoute) handleRoute(activeRoute);
                  setModal18Open(false);
                }}
                className="s16-done-btn"
              >
                {isSpanish ? "Listo" : "Done"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Slide16ResolutionScreen;
