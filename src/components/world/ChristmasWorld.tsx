"use client";

import { Application, Container } from "pixi.js";
import { useEffect, useRef } from "react";
import {
  GIFT_SLOTS_32,
  SNOWMAN_UNCHOSEN_SLOTS,
} from "@/lib/constants/giftStyles";
import type { DayNightPalette } from "@/lib/utils/solarTimes";
import { createChristmasTree } from "./ChristmasTree";
import {
  createDayNightController,
  type DayNightPixiController,
} from "./DayNightController";
import { createGiftBoxes, type DisplayGiftItem } from "./GiftBoxes";
import {
  SNOWMAN_ANCHOR,
  TREE_ANCHOR,
  computeDioramaTransform,
} from "./isometricSceneLayout";
import { createSnowman } from "./Snowman";
import { createSnowyLandscape } from "./SnowyLandscape";

export interface ChristmasWorldProps {
  unchosenGifts: DisplayGiftItem[];
  treeGifts: DisplayGiftItem[];
  palette: DayNightPalette;
  sunProgress: number;
  moonProgress: number;
  onSelectGift: (gift: DisplayGiftItem) => void;
}

/**
 * Full-viewport 2.5D PixiJS isometric diorama with HiDPI rendering,
 * integrated DayNightController, and unfiltered additive tree + lantern lights.
 */
export function ChristmasWorld({
  unchosenGifts,
  treeGifts,
  palette,
  sunProgress,
  moonProgress,
  onSelectGift,
}: ChristmasWorldProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const snowmanGiftsRef = useRef<ReturnType<typeof createGiftBoxes> | null>(null);
  const treeGiftsRef = useRef<ReturnType<typeof createGiftBoxes> | null>(null);
  const dayNightRef = useRef<DayNightPixiController | null>(null);

  const onSelectGiftRef = useRef(onSelectGift);
  const unchosenGiftsRef = useRef(unchosenGifts);
  const treeGiftsStateRef = useRef(treeGifts);
  const visualsRef = useRef({ palette, sunProgress, moonProgress });

  onSelectGiftRef.current = onSelectGift;
  unchosenGiftsRef.current = unchosenGifts;
  treeGiftsStateRef.current = treeGifts;
  visualsRef.current = { palette, sunProgress, moonProgress };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let destroyed = false;
    let resizeObserver: ResizeObserver | null = null;
    const app = new Application();

    const setup = async () => {
      const renderResolution = Math.min(window.devicePixelRatio || 1, 2);

      await app.init({
        resizeTo: host,
        antialias: true,
        backgroundColor: 0x0c1b3a,
        resolution: renderResolution,
        autoDensity: true,
      });

      if (destroyed) {
        app.destroy(true, { children: true });
        return;
      }

      host.innerHTML = "";
      host.appendChild(app.canvas);
      app.canvas.style.display = "block";
      app.canvas.style.width = "100%";
      app.canvas.style.height = "100%";

      const sceneRoot = new Container();
      const landscape = createSnowyLandscape();
      const skyDecorContainer = new Container();
      const tree = createChristmasTree();
      const snowman = createSnowman();
      const snowmanGiftGroup = createGiftBoxes();
      const treeGiftGroup = createGiftBoxes();

      snowmanGiftsRef.current = snowmanGiftGroup;
      treeGiftsRef.current = treeGiftGroup;

      // Insert sky decor behind mountains and keep lanternGlowLayer unfiltered above worldLayer
      landscape.container.removeChild(landscape.worldLayer);
      landscape.container.addChild(
        skyDecorContainer,
        landscape.worldLayer,
        landscape.lanternGlowLayer
      );

      sceneRoot.addChild(
        landscape.container,
        tree.container,
        snowman.container,
        snowmanGiftGroup.container,
        treeGiftGroup.container
      );
      app.stage.addChild(sceneRoot);

      const dayNight = createDayNightController({
        skyBackdrop: landscape.skyBackdrop,
        skyDecorContainer,
        litContainers: [
          landscape.worldLayer,
          tree.bodyLayer,
          snowman.container,
          snowmanGiftGroup.container,
          treeGiftGroup.container,
        ],
        tree,
        lanternGlows: landscape.lanternGlows,
        renderResolution,
      });
      dayNightRef.current = dayNight;

      dayNight.applyVisuals(
        visualsRef.current.palette,
        visualsRef.current.sunProgress,
        visualsRef.current.moonProgress
      );

      snowmanGiftGroup.setGifts(
        unchosenGiftsRef.current,
        SNOWMAN_ANCHOR,
        SNOWMAN_UNCHOSEN_SLOTS,
        (gift) => onSelectGiftRef.current(gift)
      );
      treeGiftGroup.setGifts(
        treeGiftsStateRef.current,
        TREE_ANCHOR,
        GIFT_SLOTS_32,
        (gift) => onSelectGiftRef.current(gift)
      );

      const applyLayout = () => {
        const w = host.clientWidth || window.innerWidth;
        const h = host.clientHeight || window.innerHeight;
        const transform = computeDioramaTransform(w, h);
        sceneRoot.scale.set(transform.scale);
        sceneRoot.position.set(transform.offsetX, transform.offsetY);
      };

      applyLayout();

      resizeObserver = new ResizeObserver(() => {
        if (!destroyed) applyLayout();
      });
      resizeObserver.observe(host);

      let elapsed = 0;
      app.ticker.add((ticker) => {
        elapsed += ticker.deltaMS * 0.001;
        const starPulse = 1 + Math.sin(elapsed * 2.2) * 0.05;
        tree.topperStar.scale.set(starPulse);
        dayNight.stepAmbientSky(elapsed);
      });
    };

    void setup();

    return () => {
      destroyed = true;
      snowmanGiftsRef.current = null;
      treeGiftsRef.current = null;
      dayNightRef.current = null;
      resizeObserver?.disconnect();
      if (app.renderer) {
        app.destroy(true, { children: true });
      }
    };
  }, []);

  useEffect(() => {
    dayNightRef.current?.applyVisuals(palette, sunProgress, moonProgress);
  }, [palette, sunProgress, moonProgress]);

  useEffect(() => {
    snowmanGiftsRef.current?.setGifts(
      unchosenGifts,
      SNOWMAN_ANCHOR,
      SNOWMAN_UNCHOSEN_SLOTS,
      (gift) => onSelectGiftRef.current(gift)
    );
  }, [unchosenGifts]);

  useEffect(() => {
    treeGiftsRef.current?.setGifts(
      treeGifts,
      TREE_ANCHOR,
      GIFT_SLOTS_32,
      (gift) => onSelectGiftRef.current(gift)
    );
  }, [treeGifts]);

  return (
    <div
      ref={hostRef}
      className="relative h-full w-full overflow-hidden select-none"
      aria-label="Christmas Wonderland 2.5D Isometric Scene"
    />
  );
}
