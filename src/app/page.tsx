"use client";

import { useEffect, useMemo, useState } from "react";
import { EnterScreen } from "@/components/ui/EnterScreen";
import { MusicControls } from "@/components/ui/MusicControls";
import { WishPaper, type WishSubmitResponse } from "@/components/ui/WishPaper";
import {
  ChristmasWorld,
  type FlyingGiftFlight,
} from "@/components/world/ChristmasWorld";
import type { DisplayGiftItem } from "@/components/world/GiftBoxes";
import { StarCountdown } from "@/components/world/StarCountdown";
import { useCountdown } from "@/hooks/useCountdown";
import { useDayNight } from "@/hooks/useDayNight";
import { useMusic } from "@/hooks/useMusic";
import {
  GIFT_PALETTES,
  buildPreviewShowcaseGifts,
  buildSnowmanUnchosenGifts,
} from "@/lib/constants/giftStyles";
import en from "@/locales/en.json";
import type { GiftStyleId } from "@/types/gift";
import type { LocalEnvironmentalState, WorldSummaryResponse } from "@/types/world";

const SKY_MODE_OPTIONS: Array<{ label: string; value: LocalEnvironmentalState | null }> = [
  { label: "Auto", value: null },
  { label: "Day", value: "DAYTIME" },
  { label: "Sunset", value: "SUNSET" },
  { label: "Twilight", value: "TWILIGHT" },
  { label: "Night", value: "NIGHTTIME" },
];

const HUD_THEMES: Record<
  LocalEnvironmentalState,
  {
    glass: string;
    title: string;
    subtext: string;
    mutedText: string;
    activeChip: string;
    inactiveChip: string;
    accentPill: string;
  }
> = {
  DAYTIME: {
    glass:
      "border-white/85 bg-white/80 text-slate-800 shadow-[0_8px_28px_rgba(125,175,220,0.28)]",
    title: "text-slate-900",
    subtext: "text-sky-700",
    mutedText: "text-slate-600",
    activeChip: "bg-sky-500 text-white shadow-sm",
    inactiveChip: "text-slate-700 hover:bg-sky-100/80",
    accentPill:
      "border-amber-300/80 bg-amber-50/90 text-amber-900 hover:bg-amber-100/90",
  },
  SUNSET: {
    glass:
      "border-amber-200/75 bg-amber-50/85 text-amber-950 shadow-[0_8px_30px_rgba(249,115,22,0.25)]",
    title: "text-amber-950",
    subtext: "text-orange-700",
    mutedText: "text-amber-900/80",
    activeChip: "bg-orange-500 text-white shadow-sm",
    inactiveChip: "text-amber-900 hover:bg-orange-200/55",
    accentPill:
      "border-orange-300/80 bg-orange-100/90 text-orange-950 hover:bg-orange-200/80",
  },
  TWILIGHT: {
    glass:
      "border-indigo-300/35 bg-indigo-950/70 text-indigo-50 shadow-[0_8px_32px_rgba(67,56,202,0.3)]",
    title: "text-white",
    subtext: "text-indigo-200",
    mutedText: "text-indigo-200/90",
    activeChip: "bg-indigo-400 text-slate-950 shadow-sm",
    inactiveChip: "text-indigo-100 hover:bg-white/10",
    accentPill:
      "border-amber-300/35 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30",
  },
  NIGHTTIME: {
    glass:
      "border-amber-200/25 bg-slate-950/70 text-slate-100 shadow-[0_8px_34px_rgba(2,6,23,0.55)]",
    title: "text-white",
    subtext: "text-amber-200",
    mutedText: "text-slate-300",
    activeChip: "bg-amber-400 text-slate-950 shadow-sm",
    inactiveChip: "text-slate-200 hover:bg-white/10",
    accentPill:
      "border-amber-300/35 bg-amber-950/75 text-amber-100 hover:bg-amber-900/85",
  },
};

export default function HomePage() {
  const [hasEntered, setHasEntered] = useState(false);
  const [world, setWorld] = useState<WorldSummaryResponse | null>(null);
  const [shuffleOffset, setShuffleOffset] = useState(0);
  const [showOwnGiftPreview, setShowOwnGiftPreview] = useState(true);
  const [selectedGift, setSelectedGift] = useState<DisplayGiftItem | null>(null);

  const [wishPaperStyle, setWishPaperStyle] = useState<GiftStyleId | null>(null);
  const [submittedOwnStyle, setSubmittedOwnStyle] = useState<GiftStyleId | null>(null);
  const [flyingGift, setFlyingGift] = useState<FlyingGiftFlight | null>(null);
  const [confirmationToast, setConfirmationToast] = useState<string | null>(null);

  const {
    evaluation,
    animatedPalette,
    animatedSunProgress,
    animatedMoonProgress,
    localClockLabel,
    sunriseLabel,
    sunsetLabel,
    timezone,
    geoStatus,
    forcedState,
    setForcedState,
    requestGeolocation,
  } = useDayNight();

  const countdown = useCountdown(
    world?.serverTimeMs ?? null,
    world?.celebrationTimestampMs
  );
  const activeEventState = world ? countdown.liveEventState : "PREVIEW";
  const isCelebration = countdown.liveEventState === "CHRISTMAS_CELEBRATION";
  const music = useMusic(isCelebration, world?.serverTimeMs ?? null);

  useEffect(() => {
    let active = true;

    fetch("/api/world")
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return (await res.json()) as WorldSummaryResponse;
      })
      .then((data) => {
        if (active) setWorld(data);
      })
      .catch(() => {
        // Keep static showcase operational if Worker isn't running locally
      });

    return () => {
      active = false;
    };
  }, []);

  const unchosenGifts = useMemo<DisplayGiftItem[]>(() => {
    return buildSnowmanUnchosenGifts().map((gift) => ({
      ...gift,
      zone: "snowman-unchosen",
    }));
  }, []);

  const treeGifts = useMemo<DisplayGiftItem[]>(() => {
    return buildPreviewShowcaseGifts(shuffleOffset, 32).map((gift, index) => {
      const isOwn = (showOwnGiftPreview || Boolean(submittedOwnStyle)) && index === 10;
      return {
        ...gift,
        giftStyle: isOwn && submittedOwnStyle ? submittedOwnStyle : gift.giftStyle,
        zone: "tree-placed",
        isOwnGift: isOwn,
      };
    });
  }, [shuffleOffset, showOwnGiftPreview, submittedOwnStyle]);

  const displayedWishCount = world?.approvedWishesCount ?? 0;
  const wishesCounterLabel = en.world.wishesCounter.replace(
    "{count}",
    String(displayedWishCount)
  );

  const selectedPalette = selectedGift
    ? GIFT_PALETTES[selectedGift.giftStyle]
    : null;
  const hudTheme = HUD_THEMES[evaluation.state];

  const handleEnterWonderland = () => {
    music.unlockAndPlay();
    setHasEntered(true);
  };

  const handleSelectGift = (gift: DisplayGiftItem) => {
    if (gift.zone === "snowman-unchosen") {
      setSelectedGift(null);
      setWishPaperStyle(gift.giftStyle);
      return;
    }
    setSelectedGift(gift);
  };

  const handleSubmitWish = async (payload: {
    displayName: string;
    wishText: string;
    giftStyle: GiftStyleId;
    turnstileToken: string;
  }): Promise<WishSubmitResponse> => {
    // Phase 6 will wire POST /api/wishes for live D1 persistence during PRE_CHRISTMAS
    if (countdown.liveEventState === "PRE_CHRISTMAS") {
      try {
        const res = await fetch("/api/wishes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.status !== 404) {
          const data = (await res.json()) as { error?: string };
          if (!res.ok) {
            return { ok: false, errorMessage: data.error };
          }
        }
      } catch {
        // Fallback smoothly until Phase 6 route is deployed
      }
    }

    setSubmittedOwnStyle(payload.giftStyle);
    setShowOwnGiftPreview(true);
    setFlyingGift({
      giftStyle: payload.giftStyle,
      targetSlotIndex: 10,
      nonce: Date.now(),
    });
    window.setTimeout(() => {
      setConfirmationToast(en.wishForm.successMessage);
    }, 1100);
    window.setTimeout(() => {
      setConfirmationToast(null);
    }, 6500);

    return { ok: true };
  };

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#0c1b3a]">
      <ChristmasWorld
        unchosenGifts={unchosenGifts}
        treeGifts={treeGifts}
        palette={animatedPalette}
        environmentalState={evaluation.state}
        sunProgress={animatedSunProgress}
        moonProgress={animatedMoonProgress}
        flyingGift={flyingGift}
        onSelectGift={handleSelectGift}
      />

      <EnterScreen visible={!hasEntered} onEnter={handleEnterWonderland} />

      <WishPaper
        open={Boolean(wishPaperStyle)}
        giftStyle={wishPaperStyle}
        isPreviewLockedNotice={countdown.liveEventState === "CLOSED"}
        onClose={() => setWishPaperStyle(null)}
        onSubmitWish={handleSubmitWish}
      />

      {/* Top responsive HUD + Adaptive Sky Countdown */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2.5 p-3 sm:p-5 md:flex-nowrap">
        <div
          className={`pointer-events-auto order-1 rounded-2xl border px-3.5 py-2 backdrop-blur-md transition-colors duration-700 sm:px-4 ${hudTheme.glass}`}
        >
          <h1 className={`text-sm font-bold tracking-tight sm:text-base ${hudTheme.title}`}>
            {en.meta.title}
          </h1>
          <p className={`text-[11px] font-medium sm:text-xs ${hudTheme.subtext}`}>
            {wishesCounterLabel}
          </p>
        </div>

        <div className="order-3 flex w-full justify-center md:order-2 md:w-auto">
          <StarCountdown
            environmentalState={evaluation.state}
            countdown={countdown}
            isCelebration={isCelebration}
          />
        </div>

        <div className="pointer-events-auto order-2 flex flex-wrap items-center justify-end gap-2 md:order-3">
          <button
            type="button"
            onClick={requestGeolocation}
            disabled={geoStatus === "requesting"}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-md transition-colors duration-700 ${hudTheme.glass} ${hudTheme.mutedText}`}
            title={`Local clock: ${localClockLabel} (${timezone}) · Sunrise ${sunriseLabel} · Sunset ${sunsetLabel}`}
          >
            {geoStatus === "granted"
              ? `${localClockLabel} · Sun ${sunriseLabel}–${sunsetLabel}`
              : geoStatus === "requesting"
                ? "Syncing location..."
                : geoStatus === "fallback"
                  ? `${localClockLabel} (${timezone})`
                  : `${localClockLabel} · Exact Sun`}
          </button>

          <div
            className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors duration-700 ${hudTheme.glass}`}
          >
            <span
              className="inline-block h-2 w-2 rounded-full bg-emerald-500"
              aria-hidden="true"
            />
            <span>{activeEventState}</span>
          </div>
        </div>
      </header>

      {/* Wish placement confirmation toast */}
      {confirmationToast ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center px-4">
          <div className="pointer-events-auto rounded-2xl border border-amber-300/45 bg-slate-950/85 px-5 py-3 text-center text-sm font-medium text-amber-100 shadow-2xl backdrop-blur-md">
            {confirmationToast}
          </div>
        </div>
      ) : null}

      {/* Selected tree gift feedback pill */}
      {selectedGift && selectedPalette && !confirmationToast ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4 sm:bottom-24">
          <div className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border border-amber-200/35 bg-slate-950/85 px-4 py-3 text-sm text-white shadow-xl backdrop-blur-md">
            <div className="flex-1">
              <p className="font-semibold text-amber-200">
                {selectedGift.isOwnGift
                  ? en.world.yourWishBadge
                  : selectedPalette.label}
              </p>
              <p className="mt-0.5 text-xs text-slate-200">
                {selectedGift.isOwnGift
                  ? "This gift belongs to your wish and rests safely beneath the tree."
                  : "Placed gift beneath the tree — gift unwrapping opens December 26."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedGift(null)}
              className="rounded-lg border border-white/15 px-2.5 py-1 text-xs text-slate-200 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}

      {/* Bottom showcase, sky preview & day/night-harmonized live music controls */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-between gap-2.5 p-3 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedGift(null);
              setShuffleOffset((prev) => prev + 1);
            }}
            className={`pointer-events-auto rounded-full border px-3.5 py-2 text-xs font-semibold backdrop-blur-md transition-colors duration-700 focus-visible:outline-2 focus-visible:outline-amber-300 ${hudTheme.glass}`}
          >
            {en.world.shuffleGifts}
          </button>

          <button
            type="button"
            onClick={() => setShowOwnGiftPreview((prev) => !prev)}
            aria-pressed={showOwnGiftPreview}
            className={`pointer-events-auto rounded-full border px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur-md transition-colors duration-700 focus-visible:outline-2 focus-visible:outline-amber-300 ${hudTheme.accentPill}`}
          >
            {showOwnGiftPreview ? "Hide Your Wish Badge" : "Show Your Wish Badge"}
          </button>

          <div
            className={`pointer-events-auto flex items-center gap-1 rounded-full border p-1 backdrop-blur-md transition-colors duration-700 ${hudTheme.glass}`}
            role="group"
            aria-label="Sky environment preview"
          >
            {SKY_MODE_OPTIONS.map((opt) => {
              const active = forcedState === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setForcedState(opt.value)}
                  aria-pressed={active}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    active ? hudTheme.activeChip : hudTheme.inactiveChip
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <MusicControls music={music} environmentalState={evaluation.state} />
      </footer>
    </main>
  );
}
