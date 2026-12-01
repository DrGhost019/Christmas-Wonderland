"use client";

import { Application, Container, Graphics } from "pixi.js";
import { useEffect, useRef } from "react";
import {
  GIFT_PALETTES,
  GIFT_SLOTS_32,
  GIFT_STYLE_IDS,
  SNOWMAN_UNCHOSEN_SLOTS,
} from "@/lib/constants/giftStyles";
import type { DayNightPalette } from "@/lib/utils/solarTimes";
import type { GiftStyleId } from "@/types/gift";
import type { LocalEnvironmentalState } from "@/types/world";
import { createAuroraBorealis } from "./AuroraBorealis";
import { createChristmasTree } from "./ChristmasTree";
import {
  createDayNightController,
  type DayNightPixiController,
} from "./DayNightController";
import {
  createGiftBoxes,
  drawIsometricGiftBox,
  type DisplayGiftItem,
} from "./GiftBoxes";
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

export interface FlyingGiftFlight {
  giftStyle: GiftStyleId;
  targetSlotIndex: number;
  nonce: number;
}

export interface ChristmasWorldProps {
  unchosenGifts: DisplayGiftItem[];
  treeGifts: DisplayGiftItem[];
  palette: DayNightPalette;
  environmentalState: LocalEnvironmentalState;
  sunProgress: number;
  moonProgress: number;
  flyingGift?: FlyingGiftFlight | null;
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
  flyingGift = null,
  onSelectGift,
}: ChristmasWorldProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const snowmanGiftsRef = useRef<ReturnType<typeof createGiftBoxes> | null>(null);
  const treeGiftsRef = useRef<ReturnType<typeof createGiftBoxes> | null>(null);
  const dayNightRef = useRef<DayNightPixiController | null>(null);
  const flightLayerRef = useRef<Container | null>(null);
  const activeFlightRef = useRef<{
    node: Container;
    trail: Graphics;
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    elapsed: number;
    duration: number;
  } | null>(null);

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
      const flightLayer = new Container();

      const aurora = createAuroraBorealis();
      const shootingStars = createShootingStars();
      const santaSleigh = createSantaSleigh();
      const initialCompact = (host.clientWidth || window.innerWidth) < 768;
      const snowfall = createSnowfall(initialCompact, reducedMotion);

      snowmanGiftsRef.current = snowmanGiftGroup;
      treeGiftsRef.current = treeGiftGroup;
      flightLayerRef.current = flightLayer;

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
        flightLayer,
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

        // Animate wish gift gliding in an arc from the snowman clearing to the tree
        const flight = activeFlightRef.current;
        if (flight) {
          flight.elapsed += deltaSec;
          const rawT = Math.min(1, flight.elapsed / flight.duration);
          const eased = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
          const x = flight.startX + (flight.endX - flight.startX) * eased;
          const y =
            flight.startY +
            (flight.endY - flight.startY) * eased -
            Math.sin(rawT * Math.PI) * 155;

          flight.node.position.set(x, y);
          flight.node.scale.set(0.95 + Math.sin(rawT * Math.PI) * 0.25);
          flight.node.rotation = Math.sin(rawT * Math.PI * 2) * 0.08;

          flight.trail.clear();
          for (let i = 1; i <= 6; i++) {
            const backT = Math.max(0, rawT - i * 0.035);
            const bx = flight.startX + (flight.endX - flight.startX) * backT;
            const by =
              flight.startY +
              (flight.endY - flight.startY) * backT -
              Math.sin(backT * Math.PI) * 155;
            flight.trail
              .circle(bx, by - 12, Math.max(1.2, 4.5 - i * 0.5))
              .fill({ color: 0xfde68a, alpha: (1 - i / 7) * (1 - rawT * 0.4) });
          }

          if (rawT >= 1) {
            flight.node.destroy({ children: true });
            flight.trail.destroy();
            activeFlightRef.current = null;
          }
        }
      });
    };

    void setup();

    return () => {
      destroyed = true;
      snowmanGiftsRef.current = null;
      treeGiftsRef.current = null;
      dayNightRef.current = null;
      flightLayerRef.current = null;
      activeFlightRef.current = null;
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

  useEffect(() => {
    if (!flyingGift || !flightLayerRef.current) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const layer = flightLayerRef.current;
    const old = layer.removeChildren();
    for (const c of old) c.destroy({ children: true });

    const startSlotIdx = Math.max(0, GIFT_STYLE_IDS.indexOf(flyingGift.giftStyle));
    const startSlot =
      SNOWMAN_UNCHOSEN_SLOTS[startSlotIdx % SNOWMAN_UNCHOSEN_SLOTS.length];
    const endSlot =
      GIFT_SLOTS_32[flyingGift.targetSlotIndex % GIFT_SLOTS_32.length];

    const startX = SNOWMAN_ANCHOR.x + startSlot.dx;
    const startY = SNOWMAN_ANCHOR.y + startSlot.dy;
    const endX = TREE_ANCHOR.x + endSlot.dx;
    const endY = TREE_ANCHOR.y + endSlot.dy;

    const palette =
      GIFT_PALETTES[flyingGift.giftStyle] ?? GIFT_PALETTES["crimson-gold"];
    const trail = new Graphics();
    trail.blendMode = "add";

    const node = new Container();
    const box = new Graphics();
    drawIsometricGiftBox(box, palette, true);
    node.addChild(box);
    node.position.set(startX, startY);

    layer.addChild(trail, node);
    activeFlightRef.current = {
      node,
      trail,
      startX,
      startY,
      endX,
      endY,
      elapsed: 0,
      duration: 1.15,
    };
  }, [flyingGift]);

  return (
    <div
      ref={hostRef}
      className="relative h-full w-full overflow-hidden select-none"
      aria-label="Christmas Wonderland 2.5D Isometric Scene"
    />
  );
}
