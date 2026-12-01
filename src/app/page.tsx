"use client";

import { useEffect, useMemo, useState } from "react";
import { EnterScreen } from "@/components/ui/EnterScreen";
import { MusicControls } from "@/components/ui/MusicControls";
import { ChristmasWorld } from "@/components/world/ChristmasWorld";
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
import type { LocalEnvironmentalState, WorldSummaryResponse } from "@/types/world";

const SKY_MODE_OPTIONS: Array<{ label: string; value: LocalEnvironmentalState | null }> = [
  { label: "Auto", value: null },
  { label: "Day", value: "DAYTIME" },
  { label: "Sunset", value: "SUNSET" },
  { label: "Twilight", value: "TWILIGHT" },
  { label: "Night", value: "NIGHTTIME" },
];

export default function HomePage() {
  const [hasEntered, setHasEntered] = useState(false);
  const [world, setWorld] = useState<WorldSummaryResponse | null>(null);
  const [shuffleOffset, setShuffleOffset] = useState(0);
  const [showOwnGiftPreview, setShowOwnGiftPreview] = useState(true);
  const [selectedGift, setSelectedGift] = useState<DisplayGiftItem | null>(null);

  const {
    evaluation,
    animatedPalette,
    timezone,
    geoStatus,
    forcedState,
    setForcedState,
    requestGeolocation,
  } = useDayNight();

  const isCelebration = world?.eventState === "CHRISTMAS_CELEBRATION";
  const countdown = useCountdown(
    world?.serverTimeMs ?? null,
    world?.celebrationTimestampMs
  );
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
    return buildPreviewShowcaseGifts(shuffleOffset, 32).map((gift, index) => ({
      ...gift,
      zone: "tree-placed",
      isOwnGift: showOwnGiftPreview && index === 10,
    }));
  }, [shuffleOffset, showOwnGiftPreview]);

  const displayedWishCount = world?.approvedWishesCount ?? 0;
  const wishesCounterLabel = en.world.wishesCounter.replace(
    "{count}",
    String(displayedWishCount)
  );

  const selectedPalette = selectedGift
    ? GIFT_PALETTES[selectedGift.giftStyle]
    : null;

  const handleEnterWonderland = () => {
    // Synchronous call inside click event unlocks audio on iOS Safari & mobile
    music.unlockAndPlay();
    setHasEntered(true);
  };

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#0c1b3a]">
      <ChristmasWorld
        unchosenGifts={unchosenGifts}
        treeGifts={treeGifts}
        palette={animatedPalette}
        environmentalState={evaluation.state}
        sunProgress={evaluation.sunProgress}
        moonProgress={evaluation.moonProgress}
        onSelectGift={(gift) => setSelectedGift(gift)}
      />

      <EnterScreen visible={!hasEntered} onEnter={handleEnterWonderland} />

      {/* Top responsive HUD + Adaptive Sky Countdown */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2.5 p-3 sm:p-5 md:flex-nowrap">
        <div className="pointer-events-auto order-1 rounded-2xl border border-white/15 bg-slate-950/65 px-3.5 py-2 text-white shadow-lg backdrop-blur-md sm:px-4">
          <h1 className="text-sm font-bold tracking-tight sm:text-base">
            {en.meta.title}
          </h1>
          <p className="text-[11px] text-amber-200/90 sm:text-xs">{wishesCounterLabel}</p>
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
            disabled={geoStatus === "requesting" || geoStatus === "granted"}
            className="rounded-full border border-white/15 bg-slate-950/65 px-3 py-1.5 text-[11px] font-medium text-slate-200 shadow-lg backdrop-blur-md transition hover:bg-slate-900/85 disabled:opacity-75"
            title={`Detected timezone: ${timezone}`}
          >
            {geoStatus === "granted"
              ? `Solar Sync (${timezone})`
              : geoStatus === "requesting"
                ? "Locating..."
                : geoStatus === "fallback"
                  ? `Local Clock (${timezone})`
                  : `Local Sky (${timezone}) · Exact Sun`}
          </button>

          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/65 px-3.5 py-1.5 text-xs font-medium text-slate-100 shadow-lg backdrop-blur-md">
            <span
              className="inline-block h-2 w-2 rounded-full bg-emerald-400"
              aria-hidden="true"
            />
            <span>{world ? world.eventState : "PREVIEW"}</span>
          </div>
        </div>
      </header>

      {/* Selected gift feedback pill */}
      {selectedGift && selectedPalette ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4 sm:bottom-24">
          <div className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border border-amber-200/30 bg-slate-950/80 px-4 py-3 text-sm text-white shadow-xl backdrop-blur-md">
            <div className="flex-1">
              <p className="font-semibold text-amber-200">
                {selectedGift.isOwnGift
                  ? en.world.yourWishBadge
                  : selectedPalette.label}
              </p>
              <p className="mt-0.5 text-xs text-slate-200">
                {selectedGift.isOwnGift
                  ? "This gift belongs to your wish and rests safely beneath the tree."
                  : selectedGift.zone === "snowman-unchosen"
                    ? "Unchosen gift selected near the snowman — wish parchment will open here in Phase 5."
                    : "Placed gift beneath the tree — gift unwrapping will connect here in Phase 7."}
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

      {/* Bottom showcase, sky preview & music controls */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-between gap-2.5 p-3 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedGift(null);
              setShuffleOffset((prev) => prev + 1);
            }}
            className="pointer-events-auto rounded-full border border-white/20 bg-slate-950/70 px-3.5 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-slate-900/90 focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            {en.world.shuffleGifts}
          </button>

          <button
            type="button"
            onClick={() => setShowOwnGiftPreview((prev) => !prev)}
            aria-pressed={showOwnGiftPreview}
            className="pointer-events-auto rounded-full border border-amber-300/35 bg-amber-950/70 px-3.5 py-2 text-xs font-semibold text-amber-100 shadow-lg backdrop-blur-md transition hover:bg-amber-900/85 focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            {showOwnGiftPreview ? "Hide Your Wish Badge" : "Show Your Wish Badge"}
          </button>

          <div
            className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/15 bg-slate-950/70 p-1 shadow-lg backdrop-blur-md"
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
                    active
                      ? "bg-amber-400 text-slate-950"
                      : "text-slate-200 hover:bg-white/10"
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
