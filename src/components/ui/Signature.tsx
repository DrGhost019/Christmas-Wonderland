"use client";

import { motion } from "framer-motion";
import { getWishTypographyProps } from "@/lib/utils/scriptDirection";
import en from "@/locales/en.json";

export interface SignatureProps {
  signerName: string;
  disabled: boolean;
  isSubmitting: boolean;
  isSigned: boolean;
  onSign: () => void;
}

/**
 * Refined parchment signature interaction with multi-stroke calligraphic pen
 * flourish, flowing handwritten signature script, and stamped crimson wax seal.
 */
export function Signature({
  signerName,
  disabled,
  isSubmitting,
  isSigned,
  onSign,
}: SignatureProps) {
  const displaySignature = signerName.trim() || "A Kind Friend";
  const sigTypography = getWishTypographyProps(displaySignature);

  return (
    <div className="pt-2">
      <div className="mb-1 flex items-center justify-between text-[11px] font-medium italic text-amber-900/70">
        <span className="font-parchment text-sm">Signed beneath the winter stars,</span>
        {isSigned ? (
          <span className="font-parchment text-xs font-semibold uppercase tracking-widest text-amber-900/80">
            Sealed
          </span>
        ) : null}
      </div>

      <button
        type="button"
        disabled={disabled || isSubmitting || isSigned}
        onClick={onSign}
        className={`group relative flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 transition focus-visible:outline-2 focus-visible:outline-amber-800 ${
          isSigned
            ? "cursor-default bg-amber-950/[0.03]"
            : disabled
              ? "cursor-not-allowed opacity-55"
              : "cursor-pointer hover:bg-amber-900/[0.06]"
        }`}
      >
        {isSigned ? (
          <div className="flex w-full items-center justify-between gap-3">
            {/* Multi-stroke intricate calligraphy flourish + cursive name */}
            <div className="relative flex flex-1 flex-col items-start">
              <div className="relative flex items-end gap-2">
                <svg
                  className="h-14 w-56 text-[#2c1608] sm:w-64"
                  viewBox="0 0 280 72"
                  fill="none"
                  aria-hidden="true"
                >
                  {/* 1. Ornate copperplate initial capital loop */}
                  <motion.path
                    d="M18 46 C 8 24, 24 6, 42 12 C 56 17, 48 44, 30 48 C 16 51, 14 34, 34 26 C 50 19, 64 16, 70 30"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0.35 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.48, ease: "easeOut" }}
                  />
                  {/* 2. Intricate mid-word cursive ascenders & rhythmic ligatures */}
                  <motion.path
                    d="M70 30 C 78 16, 86 10, 88 26 C 90 40, 96 44, 104 28 C 110 16, 118 20, 120 32 C 122 42, 132 10, 142 14 C 150 17, 134 48, 146 44 C 156 40, 162 22, 170 24 C 178 26, 174 42, 186 34 C 194 28, 200 18, 208 26 C 214 32, 222 24, 232 22"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.95 }}
                    transition={{ delay: 0.32, duration: 0.55, ease: "easeInOut" }}
                  />
                  {/* 3. Graceful cross-flourish & sweeping tail swash */}
                  <motion.path
                    d="M232 22 C 248 16, 266 10, 256 26 C 244 46, 170 58, 92 56 C 56 55, 32 58, 18 63"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.9 }}
                    transition={{ delay: 0.72, duration: 0.45, ease: "easeOut" }}
                  />
                  {/* 4. Final delicate ink accent & dot */}
                  <motion.path
                    d="M126 11 C 134 6, 146 6, 152 10 M242 36 C 248 34, 254 34, 260 36"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.85 }}
                    transition={{ delay: 1.05, duration: 0.25, ease: "easeOut" }}
                  />
                </svg>

                <motion.span
                  dir={sigTypography.dir}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.45, duration: 0.55 }}
                  className={`-ms-6 pb-2 text-2xl text-[#2c1608] sm:text-3xl ${sigTypography.fontClass}`}
                >
                  {displaySignature}
                </motion.span>
              </div>
              <div className="h-px w-full bg-gradient-to-r from-amber-900/45 via-amber-900/30 to-transparent" />
            </div>

            {/* Stamped crimson wax seal */}
            <motion.div
              initial={{ scale: 1.65, opacity: 0, rotate: -18 }}
              animate={{ scale: 1, opacity: 1, rotate: -6 }}
              transition={{ delay: 0.85, duration: 0.35, type: "spring", stiffness: 260, damping: 18 }}
              className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#b91c1c] via-[#991b1b] to-[#680d0d] shadow-[0_4px_12px_rgba(127,29,29,0.5),inset_0_2px_4px_rgba(255,200,200,0.3)]"
              aria-hidden="true"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-200/45 bg-[#881313] shadow-inner">
                <svg className="h-4 w-4 text-amber-200/90" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.5l2.1 5.1 5.5.4-4.2 3.6 1.3 5.4L12 14.1 7.3 17l1.3-5.4L4.4 8l5.5-.4L12 2.5z" />
                </svg>
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center">
            <div className="flex items-center gap-2.5 py-1 text-[#3a200d]">
              <svg
                className="h-5 w-5 text-amber-900 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                aria-hidden="true"
              >
                <path
                  d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M16 8 2 22M17.5 15H9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="font-parchment text-lg font-bold tracking-wide">
                {isSubmitting ? "Sealing your wish..." : en.wishForm.signAction}
              </span>
            </div>
            {/* Decorative antique ink underline */}
            <div className="mt-1 flex w-4/5 items-center justify-center gap-2">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-900/45 to-amber-900/45" />
              <span className="text-[10px] text-amber-900/60" aria-hidden="true">✦</span>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent via-amber-900/45 to-amber-900/45" />
            </div>
          </div>
        )}
      </button>
    </div>
  );
}
