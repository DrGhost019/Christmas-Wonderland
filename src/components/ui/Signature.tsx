"use client";

import { motion } from "framer-motion";
import en from "@/locales/en.json";

export interface SignatureProps {
  signerName: string;
  disabled: boolean;
  isSubmitting: boolean;
  isSigned: boolean;
  onSign: () => void;
}

/**
 * Interactive parchment signature area replacing a conventional Submit button.
 * Only animates the ink signature flourish once validation & server approval succeed.
 */
export function Signature({
  signerName,
  disabled,
  isSubmitting,
  isSigned,
  onSign,
}: SignatureProps) {
  const displaySignature = signerName.trim() || "Friend";

  return (
    <div className="mt-4">
      <button
        type="button"
        disabled={disabled || isSubmitting || isSigned}
        onClick={onSign}
        className={`group relative flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-4 transition focus-visible:outline-2 focus-visible:outline-amber-700 ${
          isSigned
            ? "border-amber-700/60 bg-amber-100/70"
            : disabled
              ? "cursor-not-allowed border-amber-900/20 bg-amber-950/5 opacity-60"
              : "cursor-pointer border-amber-800/45 bg-amber-900/5 hover:border-amber-800 hover:bg-amber-900/10"
        }`}
      >
        {isSigned ? (
          <div className="flex flex-col items-center gap-1.5 py-1">
            {/* Animated ink stroke flourish */}
            <svg
              className="h-11 w-48 text-amber-950"
              viewBox="0 0 220 50"
              fill="none"
              aria-hidden="true"
            >
              <motion.path
                d="M14 34 C 34 8, 52 42, 74 22 C 92 6, 108 38, 130 22 C 152 10, 174 34, 206 18"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.9, ease: "easeInOut" }}
              />
            </svg>
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.4 }}
              className="font-serif text-lg italic font-semibold text-amber-950"
            >
              — {displaySignature}
            </motion.p>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 text-amber-950">
            <svg
              className="h-5 w-5 text-amber-800 transition-transform group-hover:-rotate-12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path
                d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M16 8 2 22M17.5 15H9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="font-serif text-base font-bold tracking-wide">
              {isSubmitting ? "Sealing your wish..." : en.wishForm.signAction}
            </span>
          </div>
        )}

        <div className="mt-2 h-px w-3/4 bg-amber-900/25" aria-hidden="true" />
      </button>
    </div>
  );
}
