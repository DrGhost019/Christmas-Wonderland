"use client";

import { AnimatePresence, motion } from "framer-motion";
import en from "@/locales/en.json";

export interface EnterScreenProps {
  visible: boolean;
  onEnter: () => void;
}

/**
 * Welcoming entry curtain for Christmas Wonderland.
 * Clicking "Enter the Wonderland" synchronously unlocks music playback
 * and transitions smoothly into the interactive 2.5D snow world.
 */
export function EnterScreen({ visible, onEnter }: EnterScreenProps) {
  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="enter-wonderland"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.7, ease: "easeInOut" }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 px-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enter-wonderland-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-amber-200/25 bg-gradient-to-b from-slate-900/95 via-slate-950/95 to-[#081226]/95 p-8 text-center shadow-[0_24px_80px_rgba(0,0,0,0.65)] sm:p-10"
          >
            {/* Subtle decorative star emblem */}
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-amber-300/35 bg-amber-400/10 text-amber-300 shadow-[0_0_30px_rgba(251,191,36,0.25)]">
              <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 2.5l2.2 5.4 5.8.5-4.4 3.8 1.3 5.7L12 14.9l-4.9 3 1.3-5.7-4.4-3.8 5.8-.5L12 2.5z"
                  fill="currentColor"
                />
              </svg>
            </div>

            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-amber-300/90">
              Christmas 2026
            </p>

            <h2
              id="enter-wonderland-title"
              className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              {en.enter.headline}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              {en.enter.subtitle}
            </p>

            <button
              type="button"
              onClick={onEnter}
              className="mt-8 inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 px-7 py-3.5 text-sm font-bold text-slate-950 shadow-[0_10px_30px_rgba(251,191,36,0.35)] transition hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:text-base"
            >
              <span>{en.enter.cta}</span>
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M5 12h14m-6-6 6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <p className="mt-4 text-[11px] text-slate-400">
              Background Christmas music will begin softly — you can pause or mute anytime.
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
