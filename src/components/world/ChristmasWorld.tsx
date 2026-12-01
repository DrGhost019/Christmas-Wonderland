"use client";

import { Application, Container } from "pixi.js";
import { useEffect, useRef } from "react";
import {
  GIFT_SLOTS_32,
  SNOWMAN_UNCHOSEN_SLOTS,
} from "@/lib/constants/giftStyles";
import type { DayNightPalette } from "@/lib/utils/solarTimes";
import type { LocalEnvironmentalState } from "@/types/world";
import { createAuroraBorealis } from "./AuroraBorealis";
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
import { createSantaSleigh } from "./SantaSleigh";
import { createShootingStars } from "./ShootingStars";
import { createSnowfall } from "./Snowfall";
import { createSnowman } from "./Snowman";
import { createSnowyLandscape } from "./SnowyLandscape";

export interface ChristmasWorldProps {
  unchosenGifts: DisplayGiftItem[];
  treeGifts: DisplayGiftItem[];
  palette: DayNightPalette;
  environmentalState: LocalEnvironmentalState;
  sunProgress: number;
  moonProgress: number;
  onSelectGift: (gift: DisplayGiftItem) => void;
}

/**
 * Full-viewport 2.5D PixiJS isometric diorama with HiDPI rendering,
 * DayNightController, snowfall, aurora borealis, Santa's sleigh, shooting stars,
 * snowman blinking/idle animations, hidden-tab pausing, and reduced-motion support.
 */
export function ChristmasWorld({
  unchosenGifts,
  treeGifts,
  palette,
  environmentalState,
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
  const visualsRef = useRef({
    palette,
    environmentalState,
    sunProgress,
    moonProgress,
  });

  onSelectGiftRef.current = onSelectGift;
  unchosenGiftsRef.current = unchosenGifts;
  treeGiftsStateRef.current = treeGifts;
  visualsRef.current = {
    palette,
    environmentalState,
    sunProgress,
    moonProgress,
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let destroyed = false;
    let resizeObserver: ResizeObserver | null = null;
    let reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motionMedia =
      typeof window !== "undefined"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    motionMedia?.addEventListener("change", handleMotionChange);

    const app = new Application();

    const handleVisibilityChange = () => {
      if (!app.ticker) return;
      if (document.hidden) {
        app.ticker.stop();
      } else {
        app.ticker.start();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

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

      const aurora = createAuroraBorealis();
      const shootingStars = createShootingStars();
      const santaSleigh = createSantaSleigh();
      const initialCompact = (host.clientWidth || window.innerWidth) < 768;
      const snowfall = createSnowfall(initialCompact, reducedMotion);

      snowmanGiftsRef.current = snowmanGiftGroup;
      treeGiftsRef.current = treeGiftGroup;

      // Sky layers sit behind distant mountain ridges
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
        treeGiftGroup.container,
        snowfall.container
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

      // Insert aurora, shooting stars & Santa sleigh inside skyDecorContainer
      skyDecorContainer.addChildAt(aurora.container, 0);
      skyDecorContainer.addChild(shootingStars.container, santaSleigh.container);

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

      if (document.hidden) {
        app.ticker.stop();
      }

      let elapsed = 0;
      app.ticker.add((ticker) => {
        const deltaSec = Math.min(0.1, ticker.deltaMS * 0.001);
        elapsed += deltaSec;
        const envState = visualsRef.current.environmentalState;

        const starPulse = reducedMotion ? 1 : 1 + Math.sin(elapsed * 2.2) * 0.05;
        tree.topperStar.scale.set(starPulse);

        dayNight.stepAmbientSky(elapsed);
        aurora.update(deltaSec, elapsed, envState, reducedMotion);
        shootingStars.update(deltaSec, envState, reducedMotion);
        santaSleigh.update(deltaSec, elapsed, envState, reducedMotion);
        snowman.updateIdleAndBlink(elapsed, envState, reducedMotion);
        snowfall.update(deltaSec, elapsed, reducedMotion);
      });
    };

    void setup();

    return () => {
      destroyed = true;
      snowmanGiftsRef.current = null;
      treeGiftsRef.current = null;
      dayNightRef.current = null;
      resizeObserver?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionMedia?.removeEventListener("change", handleMotionChange);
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
