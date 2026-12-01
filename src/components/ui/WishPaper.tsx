"use client";

import { useEffect, useMemo, useState } from "react";
import { WISH_LIMITS } from "@/lib/constants/eventSchedule";
import { GIFT_PALETTES } from "@/lib/constants/giftStyles";
import { moderateWishInput } from "@/lib/moderation/detectProfanity";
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

/**
 * Parchment-style wish authoring form with real-time bilingual + Finglish moderation,
 * Cloudflare Turnstile verification, and animated signature submission.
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

  // Live preliminary moderation & validation check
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

      // Play animated signature flourish only after approval
      setIsSigned(true);
      window.setTimeout(() => {
        setDisplayName("");
        setWishText("");
        onClose();
      }, 1450);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal open={open && Boolean(giftStyle)} onClose={onClose} ariaLabelledBy="wish-paper-title">
      <div className="relative overflow-hidden rounded-3xl border-2 border-amber-800/35 bg-gradient-to-b from-[#fbf1da] via-[#f4e3bf] to-[#ead2a2] p-6 text-amber-950 shadow-[0_24px_70px_rgba(0,0,0,0.55)] sm:p-8">
        {/* Decorative top pine/gold accent */}
        <div className="mb-4 flex items-center justify-between border-b border-amber-900/15 pb-3">
          <div className="flex items-center gap-2.5">
            {palette ? (
              <span
                className="inline-block h-5 w-5 rounded-md border border-amber-950/20 shadow-sm"
                style={{ backgroundColor: `#${palette.topColor.toString(16).padStart(6, "0")}` }}
                aria-hidden="true"
              />
            ) : null}
            <div>
              <h2
                id="wish-paper-title"
                className="font-serif text-lg font-bold text-amber-950 sm:text-xl"
              >
                Write Your Christmas Wish
              </h2>
              {palette ? (
                <p className="text-[11px] font-medium text-amber-900/70">
                  Selected Gift: {palette.label}
                </p>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close wish paper"
            className="rounded-full p-1.5 text-amber-900/70 transition hover:bg-amber-900/10 hover:text-amber-950 focus-visible:outline-2 focus-visible:outline-amber-700"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {isPreviewLockedNotice ? (
          <div className="mb-3 rounded-xl border border-amber-700/25 bg-amber-900/10 px-3 py-2 text-xs text-amber-950">
            Preview Mode: Gates officially open <strong>December 15, 2026 (00:00 UTC)</strong>. You can test the parchment, moderation filter, and signature animation right now!
          </div>
        ) : null}

        <div className="space-y-4">
          <div>
            <label
              htmlFor="wish-first-name"
              className="block font-serif text-sm font-bold text-amber-950"
            >
              {en.wishForm.firstNameLabel}
            </label>
            <input
              id="wish-first-name"
              type="text"
              maxLength={WISH_LIMITS.NAME_MAX}
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                setErrorMessage(null);
              }}
              placeholder="e.g. Sara or Daniel"
              className="mt-1.5 w-full rounded-xl border border-amber-900/25 bg-white/65 px-3.5 py-2.5 text-sm text-amber-950 placeholder:text-amber-900/40 focus:border-amber-700 focus:bg-white/85 focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-amber-900/75">
              {en.wishForm.firstNameHint}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="wish-message"
                className="block font-serif text-sm font-bold text-amber-950"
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
              maxLength={WISH_LIMITS.WISH_MAX}
              value={wishText}
              onChange={(e) => {
                setWishText(e.target.value);
                setErrorMessage(null);
              }}
              placeholder="Share a warm, kind wish for someone waiting under the Christmas tree..."
              className="mt-1.5 w-full resize-none rounded-xl border border-amber-900/25 bg-white/65 px-3.5 py-2.5 text-sm leading-relaxed text-amber-950 placeholder:text-amber-900/40 focus:border-amber-700 focus:bg-white/85 focus:outline-none"
            />
          </div>

          {/* Moderation or validation notice */}
          {hasProfanity || errorMessage ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-700/30 bg-rose-950/10 px-3.5 py-2.5 text-xs font-medium text-rose-900"
            >
              {hasProfanity ? en.wishForm.rejectedMessage : errorMessage}
            </div>
          ) : null}

          {/* Cloudflare Turnstile */}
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
    </Modal>
  );
}
