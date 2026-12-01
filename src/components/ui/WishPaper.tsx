"use client";

import { useEffect, useMemo, useState } from "react";
import { WISH_LIMITS } from "@/lib/constants/eventSchedule";
import { GIFT_PALETTES } from "@/lib/constants/giftStyles";
import { moderateWishInput } from "@/lib/moderation/detectProfanity";
import { getWishTypographyProps } from "@/lib/utils/scriptDirection";
import { validateWishFields } from "@/lib/validation/wishValidation";
import en from "@/locales/en.json";
import type { GiftStyleId } from "@/types/gift";
import { Modal } from "./Modal";
import { Signature } from "./Signature";
import { TurnstileWidget } from "./TurnstileWidget";

export interface WishSubmitResponse {
  ok: boolean;
  errorMessage?: string;
}

export interface WishPaperProps {
  open: boolean;
  giftStyle: GiftStyleId | null;
  isPreviewLockedNotice?: boolean;
  onClose: () => void;
  onSubmitWish: (payload: {
    displayName: string;
    wishText: string;
    giftStyle: GiftStyleId;
    turnstileToken: string;
  }) => Promise<WishSubmitResponse>;
}

function CornerFlourish({ className }: { className: string }) {
  return (
    <svg
      className={`pointer-events-none h-7 w-7 text-amber-900/35 ${className}`}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 33V14C3 7.9 7.9 3 14 3h19M7 29V15c0-4.4 3.6-8 8-8h14"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="8" cy="8" r="1.8" fill="currentColor" />
    </svg>
  );
}

function ScrollRod({ position }: { position: "top" | "bottom" }) {
  return (
    <div
      className={`relative z-20 -mx-3 flex h-6 items-center ${
        position === "top" ? "-mb-2.5" : "-mt-2.5"
      }`}
      aria-hidden="true"
    >
      {/* Left brass finial knob */}
      <div className="h-7 w-4 shrink-0 rounded-s-full border border-[#6e4c1e] bg-gradient-to-b from-[#f6d983] via-[#c8963e] to-[#6e4c1e] shadow-md" />
      <div className="h-5 w-1.5 shrink-0 bg-[#5c3d16]" />

      {/* Rolled parchment cylinder */}
      <div
        className="h-6 flex-1 rounded-sm border-y border-[#8b6332]/70 shadow-[0_6px_14px_rgba(38,20,6,0.45)]"
        style={{
          background:
            "linear-gradient(180deg, #8b6332 0%, #dfc088 22%, #f9ecd0 48%, #d4ae6f 78%, #6d4a22 100%)",
        }}
      />

      {/* Right brass finial knob */}
      <div className="h-5 w-1.5 shrink-0 bg-[#5c3d16]" />
      <div className="h-7 w-4 shrink-0 rounded-e-full border border-[#6e4c1e] bg-gradient-to-b from-[#f6d983] via-[#c8963e] to-[#6e4c1e] shadow-md" />
    </div>
  );
}

/**
 * Vintage rolled parchment scroll wish form with aged vignette, paper grain,
 * filigree corner ornaments, trilingual moderation, Turnstile, and calligraphy signature.
 */
export function WishPaper({
  open,
  giftStyle,
  isPreviewLockedNotice = false,
  onClose,
  onSubmitWish,
}: WishPaperProps) {
  const [displayName, setDisplayName] = useState("");
  const [wishText, setWishText] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetNonce, setTurnstileResetNonce] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSigned, setIsSigned] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setErrorMessage(null);
      setIsSigned(false);
      setIsSubmitting(false);
    }
  }, [open, giftStyle]);

  const palette = giftStyle ? GIFT_PALETTES[giftStyle] : null;
  const nameTypography = getWishTypographyProps(displayName);
  const wishTypography = getWishTypographyProps(wishText);

  const moderationCheck = useMemo(() => {
    if (!displayName.trim() && !wishText.trim()) {
      return { decision: "APPROVED" as const, reasonCode: null };
    }
    return moderateWishInput(displayName, wishText);
  }, [displayName, wishText]);

  const hasProfanity = moderationCheck.decision === "REJECTED";
  const validation = useMemo(
    () =>
      validateWishFields(
        displayName,
        wishText,
        giftStyle ?? "crimson-gold"
      ),
    [displayName, wishText, giftStyle]
  );

  const canSign =
    Boolean(giftStyle) &&
    validation.valid &&
    !hasProfanity &&
    Boolean(turnstileToken) &&
    !isSubmitting &&
    !isSigned;

  const handleSign = async () => {
    if (!giftStyle) return;
    setErrorMessage(null);

    const fieldCheck = validateWishFields(displayName, wishText, giftStyle);
    if (!fieldCheck.valid) {
      setErrorMessage(fieldCheck.errorMessage ?? "Please check your wish details.");
      return;
    }

    const mod = moderateWishInput(fieldCheck.displayName, fieldCheck.wishText);
    if (mod.decision === "REJECTED") {
      setErrorMessage(en.wishForm.rejectedMessage);
      return;
    }

    if (!turnstileToken) {
      setErrorMessage("Please complete the verification check before signing.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onSubmitWish({
        displayName: fieldCheck.displayName,
        wishText: fieldCheck.wishText,
        giftStyle,
        turnstileToken,
      });

      if (!result.ok) {
        setErrorMessage(
          result.errorMessage ?? en.wishForm.rejectedMessage
        );
        setTurnstileResetNonce((n) => n + 1);
        return;
      }

      setIsSigned(true);
      window.setTimeout(() => {
        setDisplayName("");
        setWishText("");
        onClose();
      }, 1850);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal open={open && Boolean(giftStyle)} onClose={onClose} ariaLabelledBy="wish-paper-title">
      <div className="relative mx-auto w-full max-w-[490px] px-2">
        <ScrollRod position="top" />

        {/* Main aged parchment sheet */}
        <div
          className="relative overflow-hidden border-x border-[#9c723e]/60 px-6 py-7 text-[#2f1a0a] shadow-[0_24px_60px_rgba(0,0,0,0.65),inset_0_0_46px_rgba(120,68,20,0.3)] sm:px-9 sm:py-8"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, #fcf3de 0%, #f4e2bc 58%, #e4c58f 100%)",
          }}
        >
          {/* Paper grain texture & top/bottom roll cast shadows */}
          <div className="parchment-grain pointer-events-none absolute inset-0" aria-hidden="true" />
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-[#4a280a]/25 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#4a280a]/25 to-transparent"
            aria-hidden="true"
          />

          {/* Antique filigree inner border & corner flourishes */}
          <div
            className="pointer-events-none absolute inset-3.5 rounded-sm border border-amber-900/25"
            aria-hidden="true"
          >
            <CornerFlourish className="absolute -start-0.5 -top-0.5" />
            <CornerFlourish className="absolute -end-0.5 -top-0.5 rotate-90" />
            <CornerFlourish className="absolute -bottom-0.5 -end-0.5 rotate-180" />
            <CornerFlourish className="absolute -bottom-0.5 -start-0.5 -rotate-90" />
          </div>

          <div className="relative z-10">
            {/* Scroll Header */}
            <div className="mb-4 flex items-start justify-between border-b border-amber-900/20 pb-3">
              <div className="flex items-center gap-2.5">
                {palette ? (
                  <span
                    className="inline-block h-5 w-5 rounded-sm border border-amber-950/30 shadow-sm"
                    style={{
                      backgroundColor: `#${palette.topColor.toString(16).padStart(6, "0")}`,
                    }}
                    aria-hidden="true"
                  />
                ) : null}
                <div>
                  <h2
                    id="wish-paper-title"
                    className="font-parchment text-2xl font-bold leading-none text-[#2c1608]"
                  >
                    A Christmas Wish
                  </h2>
                  {palette ? (
                    <p className="mt-1 font-parchment text-xs font-semibold italic text-amber-900/75">
                      Wrapped in {palette.label}
                    </p>
                  ) : null}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close wish scroll"
                className="rounded-full p-1 text-amber-900/65 transition hover:bg-amber-900/10 hover:text-amber-950 focus-visible:outline-2 focus-visible:outline-amber-800"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {isPreviewLockedNotice ? (
              <div className="mb-3 rounded-lg border border-amber-900/20 bg-amber-950/[0.06] px-3 py-1.5 font-parchment text-xs font-medium text-amber-950">
                Preview Mode: Gates open <strong>Dec 15, 2026 (00:00 UTC)</strong>. Feel free to test your scroll & signature!
              </div>
            ) : null}

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="wish-first-name"
                  className="block font-parchment text-base font-bold text-[#2c1608]"
                >
                  {en.wishForm.firstNameLabel}
                </label>
                <input
                  id="wish-first-name"
                  type="text"
                  dir={displayName ? nameTypography.dir : "ltr"}
                  maxLength={WISH_LIMITS.NAME_MAX}
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    setErrorMessage(null);
                  }}
                  placeholder="e.g. Sara or Daniel"
                  className={`mt-1 w-full border-b-2 border-amber-900/30 bg-amber-50/30 px-2.5 py-1.5 text-xl text-[#231206] placeholder:text-sm placeholder:italic placeholder:text-amber-900/40 focus:border-amber-800 focus:bg-amber-50/50 focus:outline-none ${
                    displayName ? nameTypography.fontClass : "font-parchment"
                  }`}
                />
                <p className="mt-1 text-[11px] italic text-amber-900/75">
                  {en.wishForm.firstNameHint}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="wish-message"
                    className="block font-parchment text-base font-bold text-[#2c1608]"
                  >
                    {en.wishForm.wishLabel}
                  </label>
                  <span className="text-[11px] font-medium tabular-nums text-amber-900/70">
                    {wishText.trim().length} / {WISH_LIMITS.WISH_MAX}
                  </span>
                </div>
                <textarea
                  id="wish-message"
                  rows={4}
                  dir={wishText ? wishTypography.dir : "ltr"}
                  maxLength={WISH_LIMITS.WISH_MAX}
                  value={wishText}
                  onChange={(e) => {
                    setWishText(e.target.value);
                    setErrorMessage(null);
                  }}
                  placeholder="Write a warm, kind wish to rest beneath the Christmas tree..."
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(transparent, transparent 31px, rgba(120, 68, 20, 0.14) 32px)",
                    lineHeight: "32px",
                  }}
                  className={`mt-1 w-full resize-none rounded-md border border-amber-900/20 bg-amber-50/25 px-3 py-1 text-xl text-[#231206] placeholder:text-base placeholder:italic placeholder:text-amber-900/40 focus:border-amber-800 focus:bg-amber-50/45 focus:outline-none ${
                    wishText ? wishTypography.fontClass : "font-parchment"
                  }`}
                />
              </div>

              {hasProfanity || errorMessage ? (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-800/35 bg-rose-950/10 px-3 py-2 text-xs font-medium text-rose-900"
                >
                  {hasProfanity ? en.wishForm.rejectedMessage : errorMessage}
                </div>
              ) : null}

              <TurnstileWidget
                resetNonce={turnstileResetNonce}
                onTokenChange={(tok) => setTurnstileToken(tok)}
              />

              <Signature
                signerName={displayName}
                disabled={!canSign}
                isSubmitting={isSubmitting}
                isSigned={isSigned}
                onSign={() => {
                  void handleSign();
                }}
              />
            </div>
          </div>
        </div>

        <ScrollRod position="bottom" />
      </div>
    </Modal>
  );
}
