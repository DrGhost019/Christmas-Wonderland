"use client";

import { useEffect, useMemo, useState } from "react";
import { ChristmasWorld } from "@/components/world/ChristmasWorld";
import type { DisplayGiftItem } from "@/components/world/GiftBoxes";
import {
  GIFT_PALETTES,
  buildPreviewShowcaseGifts,
  buildSnowmanUnchosenGifts,
} from "@/lib/constants/giftStyles";
import en from "@/locales/en.json";
import type { WorldSummaryResponse } from "@/types/world";

export default function HomePage() {
  const [world, setWorld] = useState<WorldSummaryResponse | null>(null);
  const [shuffleOffset, setShuffleOffset] = useState(0);
  const [showOwnGiftPreview, setShowOwnGiftPreview] = useState(true);
  const [selectedGift, setSelectedGift] = useState<DisplayGiftItem | null>(null);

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

  // Unchosen gift boxes resting near the snowman for wish selection
  const unchosenGifts = useMemo<DisplayGiftItem[]>(() => {
    return buildSnowmanUnchosenGifts().map((gift) => ({
      ...gift,
      zone: "snowman-unchosen",
    }));
  }, []);

  // Placed gifts resting beneath the Christmas tree (32 non-overlapping slots)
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

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#cfe4f7]">
      <ChristmasWorld
        unchosenGifts={unchosenGifts}
        treeGifts={treeGifts}
        onSelectGift={(gift) => setSelectedGift(gift)}
      />

      {/* Top responsive HUD */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
        <div className="pointer-events-auto rounded-2xl border border-slate-900/10 bg-slate-950/65 px-4 py-2.5 text-white shadow-lg backdrop-blur-md">
          <h1 className="text-base font-bold tracking-tight sm:text-lg">
            {en.meta.title}
          </h1>
          <p className="text-xs text-amber-200/90">{wishesCounterLabel}</p>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-slate-900/10 bg-slate-950/65 px-3.5 py-1.5 text-xs font-medium text-slate-100 shadow-lg backdrop-blur-md">
          <span
            className="inline-block h-2 w-2 rounded-full bg-emerald-400"
            aria-hidden="true"
          />
          <span>{world ? world.eventState : "PREVIEW"}</span>
        </div>
      </header>

      {/* Selected gift feedback pill */}
      {selectedGift && selectedPalette ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-20 flex justify-center px-4 sm:bottom-24">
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

      {/* Bottom showcase controls */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-center gap-2.5 p-4 sm:p-6">
        <button
          type="button"
          onClick={() => {
            setSelectedGift(null);
            setShuffleOffset((prev) => prev + 1);
          }}
          className="pointer-events-auto rounded-full border border-white/20 bg-slate-950/70 px-4 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-slate-900/90 focus-visible:outline-2 focus-visible:outline-amber-300 sm:text-sm"
        >
          {en.world.shuffleGifts}
        </button>

        <button
          type="button"
          onClick={() => setShowOwnGiftPreview((prev) => !prev)}
          aria-pressed={showOwnGiftPreview}
          className="pointer-events-auto rounded-full border border-amber-300/35 bg-amber-950/70 px-4 py-2 text-xs font-semibold text-amber-100 shadow-lg backdrop-blur-md transition hover:bg-amber-900/85 focus-visible:outline-2 focus-visible:outline-amber-300 sm:text-sm"
        >
          {showOwnGiftPreview ? "Hide Your Wish Badge" : "Show Your Wish Badge"}
        </button>
      </footer>
    </main>
  );
}
